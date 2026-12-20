package gr.athens.controller;

import gr.athens.model.Stop;
import gr.athens.repository.RiderRepository;
import gr.athens.service.Riders;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.List;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public record RiderController(Riders riders, RiderRepository repository) {
    record Signup(@NotBlank @Email @Size(max=254) String email,
                  @NotBlank @Size(min=8, max=72) String password, @Size(max=60) String nickname) {}
    record Session(String email, String token) {}

    @GetMapping("/session")
    Session session(Principal user, CsrfToken token) {
        return new Session(user == null ? null : user.getName(), token.getToken());
    }

    @PostMapping("/signup")
    void signup(@Valid @RequestBody Signup signup) {
        riders.register(signup.email(), signup.password(), signup.nickname());
    }

    @GetMapping("/favourites")
    List<Stop> favourites(Principal user) {
        return repository.favourites(user.getName());
    }

    @PutMapping("/favourites")
    void save(Principal user, @Valid @RequestBody Stop stop) {
        repository.save(user.getName(), stop);
    }

    @DeleteMapping("/favourites/{code}")
    void remove(Principal user, @PathVariable int code) {
        repository.remove(user.getName(), code);
    }
}
