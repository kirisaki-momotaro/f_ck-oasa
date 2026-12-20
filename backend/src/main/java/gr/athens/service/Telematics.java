package gr.athens.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import gr.athens.model.Stop;
import gr.athens.service.Board.*;
import java.time.*;
import java.util.*;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.*;

@Service
public class Telematics {
    private final RestClient api;
    // Caffeine bounds memory and lets concurrent viewers share one request per stop.
    private final Cache<Integer, Board> boards = Caffeine.newBuilder()
            .maximumSize(10000).expireAfterAccess(Duration.ofMinutes(6)).build();
    private final Cache<Integer, Route[]> routes = Caffeine.newBuilder()
            .maximumSize(10000).expireAfterWrite(Duration.ofHours(6)).build();

    private final Cache<String, Stop[]> directory = Caffeine.newBuilder()
            .expireAfterWrite(Duration.ofHours(12)).build();

    public Telematics() {
        var timeouts = new SimpleClientHttpRequestFactory();
        timeouts.setConnectTimeout(2500);
        timeouts.setReadTimeout(4000);
        // OASA serves JSON as text/html. Accept that label only on this client.
        var json = new MappingJackson2HttpMessageConverter();
        json.setSupportedMediaTypes(List.of(MediaType.APPLICATION_JSON, MediaType.TEXT_HTML));
        api = RestClient.builder().baseUrl("https://telematics.oasa.gr/api/")
                .requestFactory(timeouts).messageConverters(list -> list.add(0, json)).build();
    }

    public record Route(@JsonProperty("RouteCode") int code, @JsonProperty("LineID") String line,
                        @JsonProperty("RouteDescr") String description,
                        @JsonProperty("RouteDescrEng") String english) {}
    record Prediction(int route_code, int veh_code, int btime2) {}

    public List<Stop> search(String text) {
        String query = text.strip().toUpperCase(Locale.ROOT);
        Stop[] stops = directory.get("all", key -> api.get().uri("?act=getAllStops")
                .retrieve().body(Stop[].class));
        if (stops == null) return List.of();
        return Arrays.stream(stops).filter(stop -> stop.matches(query))
                .sorted(Comparator.comparing(stop -> !query.equals(stop.sign()) && !query.equals(String.valueOf(stop.code()))))
                .limit(30).toList();
    }

    public List<Stop> nearby(double lat, double lon) {
        Stop[] stops = api.get().uri("?act=getClosestStops&p1={lat}&p2={lon}", lat, lon)
                .retrieve().body(Stop[].class);
        if (stops == null) return List.of();
        return Arrays.asList(stops);
    }

    public Route[] routes(int code) {
        return routes.get(code, id -> api.get().uri("?act=webRoutesForStop&p1={id}", id)
                .retrieve().body(Route[].class));
    }

    public Board arrivals(int code) {
        return boards.asMap().compute(code, (id, previous) -> {
            Instant now = Instant.now();
            if (previous != null && previous.checked().plusSeconds(20).isAfter(now)) return previous;
            if (previous == null) previous = new Board(now, false, List.of());
            try {
                Prediction[] data = api.get().uri("?act=getStopArrivals&p1={id}", id)
                        .retrieve().body(Prediction[].class);
                if (data == null) return previous.update(now, null);
                return previous.update(now, Arrays.stream(data).filter(p -> p.btime2() >= 0)
                        .map(p -> new Arrival(new Vehicle(p.route_code(), p.veh_code()),
                                now.plusSeconds(60L * p.btime2()), now, false)).toList());
            } catch (RestClientException unavailable) {
                return previous.update(now, null);
            }
        });
    }
}
