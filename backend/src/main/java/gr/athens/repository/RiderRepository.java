package gr.athens.repository;

import gr.athens.model.Stop;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class RiderRepository {
    private final JdbcClient db;

    public RiderRepository(JdbcClient db) {
        this.db = db;
    }

    public String passwordHash(String email) {
        return db.sql("select password_hash from rider where email = ?")
                .param(email).query(String.class).optional().orElse(null);
    }

    public boolean register(String email, String hash, String nickname) {
        return db.sql("insert into rider (email, password_hash, nickname) values (?, ?, ?) on conflict do nothing")
                .params(email, hash, nickname).update() == 1;
    }

    public List<Stop> favourites(String email) {
        return db.sql("select code, name, lat, lon, sign, english, street from favourite where email = ? order by name, code")
                .param(email).query(Stop.class).list();
    }

    // The background job only needs stop codes, never rider identities.
    public List<Integer> favouriteCodes() {
        return db.sql("select distinct code from favourite").query(Integer.class).list();
    }

    public void save(String email, Stop stop) {
        db.sql("""
                insert into favourite (email, code, name, lat, lon, sign, english, street)
                values (?, ?, ?, ?, ?, ?, ?, ?) on conflict do nothing
                """)
                .params(email, stop.code(), stop.name(), stop.lat(), stop.lon(),
                        stop.sign(), stop.english(), stop.street()).update();
    }

    public void remove(String email, int code) {
        db.sql("delete from favourite where email = ? and code = ?").params(email, code).update();
    }
}
