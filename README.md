# F*ck OASA

An unofficial mobile web app for Athens buses. Create an account, allow location access and tap a stop to see arrivals. Tap a star to save a stop. The Favourites screen sorts by next arrival. Pull down to refresh the boards or tap the update time on a stop. Google Maps opens separately. Without location access the list starts at Syntagma Square.

## Screenshots

| Nearby stops | Stop search | Live arrivals |
| --- | --- | --- |
| ![Nearby stops at Syntagma with location off](docs/screenshots/nearby.png) | ![Search results for Syntagma with printed stop codes](docs/screenshots/search.png) | ![X95 arrivals at Syntagma with countdowns and local times](docs/screenshots/arrivals.png) |

These screenshots use the default location, Syntagma Square, with browser location access turned off. Arrival times reflect the moment of capture.

## Development

Use Node 22.12+, npm, Java 21+, Maven 3.9+, Docker Compose v2 and Make. Run `make dev` and open http://localhost:4200. Angular proxies /api to Spring Boot on loopback port 18082. PostgreSQL 16 runs in Docker on loopback port 55439 with local-only test credentials. Flyway applies migrations on startup. Stop the apps with Ctrl+C and run `make db-stop` to stop the database without removing data.

Run `make help` for separate targets, `make test` for the arrival tests and `make build` for the JAR and PWA. To use an existing local database, export DB_URL (a JDBC URL), DB_USER and DB_PASSWORD, then run `make backend` and `make frontend` in separate terminals.

## Transit data

Spring sends rounded coordinates to [OASA Telematics](https://telematics.oasa.gr/api/?act=getClosestStops&p1=37.975&p2=23.735) with latitude first. It does not store rider location. Saved stops include the stop coordinates. Avoid logging query strings at the outer proxy.

- The nearby list uses getClosestStops. Distances are approximate straight-line metres. Walking times assume 80 metres per minute.
- Search uses the getAllStops directory cached in Spring for 12 hours. Try Greek or English names, a printed sign number such as 000156, or the internal stop code 10361. Recent stops last until you reload or sign out.
- The orange boards show up to three arrivals per card. Open the stop for all arrivals, routes and Athens clock times. A dim ~ marks an estimate. Enable reduced motion on your device to disable animations.
- webRoutesForStop supplies line names and directions, cached for six hours. getStopArrivals supplies vehicle, route and minutes.
- Spring polls each distinct saved stop even with all apps closed. Each pass starts 25 seconds after the last finishes, with at most four concurrent requests. Removing the last favourite drops that stop from the next pass. Visible screens refresh every 25 seconds using the same 20-second server cache. Unsaved stops refresh on demand. No background city-wide scan. No verified provider quota. Confirm usage terms and limits before scaling.
- A missing vehicle does not prove signal loss. The server marks it estimated and keeps its last deadline until that deadline or five minutes after the last sighting, whichever comes first. A new prediction replaces it. Estimates and sessions are in memory on a single API instance. Favourites persist in PostgreSQL.

## Docker example

Use a dedicated PostgreSQL database reachable from the API container. Supply `DB_URL` (a JDBC URL), `DB_USER` and `DB_PASSWORD` through the deployment environment. Keep real credentials and site-specific configuration outside the repository. Never reuse development credentials.

Run `make docker-prod` to build and start the API and web containers. The web server listens on the host at `127.0.0.1:8080`. Use a local HTTPS reverse proxy for secure cookies and geolocation. Rate-limit sign-in and registration per client and omit query strings from access logs. The service worker caches static assets only.

Back up the database before upgrading. Flyway applies schema changes when the API starts. To rotate a password, update the database account and the deployment secret together. Changing the environment alone leaves the database password unchanged.

Verify /api/session and test account creation, sign-out, login, saving and removing a stop, denied location and installation on a phone. Sign-in lasts up to 30 days across browser restarts. Signing out or restarting the API ends it sooner. Sign out on shared devices. Accounts use email and password without email verification or password recovery.
