package gr.athens.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import gr.athens.model.Stop;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class StopTest {
    @Test
    void directoryAndNearbyUseTheSameStopWithTwoCodes() throws Exception {
        var json = new ObjectMapper();
        var directory = json.readValue("""
                {"stop_code":10361,"stop_id":"000156","stop_descr":"ΣΥΝΤΑΓΜΑ",
                 "stop_descr_eng":"SYNTAGMA","stop_lat":37.975,"stop_lng":23.735}
                """, Stop.class);
        var nearby = json.readValue("""
                {"StopCode":10361,"StopID":"000156","StopDescr":"ΣΥΝΤΑΓΜΑ",
                 "StopDescrEng":"SYNTAGMA","StopLat":37.975,"StopLng":23.735}
                """, Stop.class);
        assertEquals(directory, nearby);
        assertTrue(directory.matches("000156"));
        assertTrue(directory.matches("10361"));
        assertTrue(directory.matches("SYNT"));
        assertTrue(directory.matches("ΣΥΝΤ"));
        assertFalse(directory.matches("PEIS"));
    }
}
