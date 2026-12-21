# Working on F*ck OASA

- Read README.md and Makefile first. Keep setup and verification instructions current.
- Keep HTTP handling in backend controllers, transit rules in services and SQL in repositories. Use a new Flyway migration for schema changes. Scope favourite reads and writes to the authenticated user. Only the background poller reads distinct stop codes across accounts. Keep it independent of browser activity and reuse the shared Telematics cache.
- OASA labels JSON as HTML. Keep that exception local to Telematics. Preserve route and vehicle identity when updating Board. Never refresh the last sighting on a missing prediction.
- Keep the interface mobile first. Angular uses signals and same-origin /api calls. Never cache account, location or arrival responses in the service worker.
- Run make build. Check login, sign-up, denied location, arrivals and favourites at phone width. Use a test account with synthetic data. Verify both Compose configurations before deployment changes.
- Check that ATHSESSION lasts 30 days after login, survives browser restart and stops authenticating after logout. Keep anonymous sessions short because health checks call /api/session.
- Keep credentials and site-specific deployment files outside the repository.
- Keep LED arrival rows shared between previews and full boards. Preserve leading zeroes on printed sign numbers and use the numeric code for API requests. Check X95, a missing vehicle and the countdown between polls.
- Use the local pixel icons and fonts. Keep motion stepped and verify reduced motion at 320px and 390px. Test search by Greek and English name, printed code, the back button and pull to refresh.
- Keep deployment examples portable. Validate compose.prod.yaml with synthetic database settings and check that missing credentials stop startup.
- Capture README screenshots with a synthetic account and location permission denied. Check visible data and PNG metadata before adding them.
