package gr.athens.controller;

import gr.athens.model.Stop;
import gr.athens.service.*;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;

@RestController
@RequestMapping("/api/stops")
public record StopsController(Telematics feed) {
    @GetMapping
    List<Stop> nearby(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                      @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return feed.nearby(lat, lon);
    }

    @GetMapping("/search")
    List<Stop> search(@RequestParam @NotBlank @Size(max=80) String q) {
        return feed.search(q);
    }

    @GetMapping("/{code}/routes")
    Telematics.Route[] routes(@PathVariable @Positive int code) {
        return feed.routes(code);
    }

    @GetMapping("/{code}/arrivals")
    Board arrivals(@PathVariable @Positive int code) {
        return feed.arrivals(code);
    }

    @ExceptionHandler(RestClientException.class)
    @ResponseStatus(HttpStatus.BAD_GATEWAY)
    void unavailable() {}
}
