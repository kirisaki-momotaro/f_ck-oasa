package gr.athens.service;

import java.time.Instant;
import java.util.*;

public record Board(Instant checked, boolean available, List<Arrival> arrivals) {
    record Vehicle(int route, int bus) {}
    record Arrival(Vehicle vehicle, Instant due, Instant seen, boolean estimated) {}

    // If a 7-minute prediction disappears two minutes later, keep its original deadline.
    Board update(Instant now, List<Arrival> live) {
        Map<Vehicle, Arrival> next = new HashMap<>();
        if (live != null) {
            for (Arrival arrival : live) next.put(arrival.vehicle(), arrival);
        }
        for (Arrival old : arrivals) {
            if (old.due().isAfter(now) && old.seen().plusSeconds(300).isAfter(now)) {
                next.putIfAbsent(old.vehicle(), new Arrival(old.vehicle(), old.due(), old.seen(), true));
            }
        }
        return new Board(now, live != null, next.values().stream()
                .sorted(Comparator.comparing(Arrival::due)).toList());
    }
}
