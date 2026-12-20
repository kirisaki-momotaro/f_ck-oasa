package gr.athens.service;

import gr.athens.repository.RiderRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;

class FavouritePollerTest {
    @Test
    void reloadsSavedStopsEachPassWithoutBrowserRequests() {
        var riders = mock(RiderRepository.class);
        var feed = mock(Telematics.class);
        when(riders.favouriteCodes()).thenReturn(List.of(10361, 60025)).thenReturn(List.of(60025));
        var poller = new FavouritePoller(riders, feed);

        poller.refresh();
        poller.refresh();

        verify(feed).arrivals(10361);
        verify(feed, times(2)).arrivals(60025);
        verifyNoMoreInteractions(feed);
    }
}
