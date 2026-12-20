package gr.athens.service;

import gr.athens.repository.RiderRepository;
import java.util.concurrent.Executors;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public record FavouritePoller(RiderRepository riders, Telematics feed) {
    // Closing the pool waits for this pass to finish, so slow OASA calls cannot pile up.
    @Scheduled(fixedDelay = 25_000)
    public void refresh() {
        try (var workers = Executors.newFixedThreadPool(4)) {
            for (int code : riders.favouriteCodes()) {
                workers.execute(() -> feed.arrivals(code));
            }
        }
    }
}
