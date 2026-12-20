package gr.athens.service;

import gr.athens.repository.RiderRepository;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public record Riders(RiderRepository repository, PasswordEncoder passwords) implements UserDetailsService {
    @Override
    public UserDetails loadUserByUsername(String username) {
        String email = username.toLowerCase(Locale.ROOT);
        String hash = repository.passwordHash(email);
        if (hash == null) throw new UsernameNotFoundException("Unknown rider");
        return User.withUsername(email).password(hash).roles("RIDER").build();
    }

    public void register(String email, String password, String nickname) {
        // BCrypt only handles 72 bytes, which can be fewer than 72 Greek letters.
        if (password.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if (!repository.register(email.toLowerCase(Locale.ROOT), passwords.encode(password), nickname))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
    }
}
