package gr.athens.service;

import gr.athens.service.Board.*;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BoardTest {
    @Test
    void missingVehiclesKeepTheirDeadlineUntilRecoveryOrExpiry() {
        var now = Instant.EPOCH;
        var bus = new Vehicle(1, 2);
        var original = new Board(now, true, List.of(new Arrival(bus, now.plusSeconds(420), now, false)));
        var missing = original.update(now.plusSeconds(120), List.of());
        assertEquals(new Arrival(bus, now.plusSeconds(420), now, true), missing.arrivals().getFirst());
        assertTrue(missing.update(now.plusSeconds(300), null).arrivals().isEmpty());
        var recovered = new Arrival(bus, now.plusSeconds(240), now.plusSeconds(180), false);
        var fresh = missing.update(recovered.seen(), List.of(recovered));
        assertEquals(List.of(recovered), fresh.arrivals());
        assertTrue(fresh.update(recovered.due(), List.of()).arrivals().isEmpty());
    }
}
