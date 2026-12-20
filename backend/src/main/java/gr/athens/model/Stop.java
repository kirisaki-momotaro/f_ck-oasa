package gr.athens.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.*;
import java.util.Locale;

// Nearby stops and the city directory use different names for the same fields.
@JsonIgnoreProperties(ignoreUnknown=true)
public record Stop(
        @JsonAlias({"StopCode", "stop_code"}) @Positive int code,
        @JsonAlias({"StopDescr", "stop_descr"}) @NotBlank @Size(max=200) String name,
        @JsonAlias({"StopLat", "stop_lat"}) @DecimalMin("-90") @DecimalMax("90") double lat,
        @JsonAlias({"StopLng", "stop_lng"}) @DecimalMin("-180") @DecimalMax("180") double lon,
        @JsonAlias({"StopID", "stop_id"}) @Size(max=32) String sign,
        @JsonAlias({"StopDescrEng", "stop_descr_eng"}) @Size(max=250) String english,
        @JsonAlias("StopStreet") @Size(max=250) String street) {

    // The sign can say 000156 while the arrivals API expects 10361.
    public boolean matches(String query) {
        return code > 0 && lat > 0 && lon > 0 && name != null &&
                (String.valueOf(code).contains(query) || (sign != null && sign.contains(query))
                || name.toUpperCase(Locale.ROOT).contains(query)
                || (english != null && english.toUpperCase(Locale.ROOT).contains(query)));
    }
}
