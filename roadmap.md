# Authentication
- [x] Add sign-up, sign-in, social login, and password recovery.
- [x] Show session-aware sign-in/sign-out controls without restricting villa pages.
- [ ] Verify successful registration and signed-in/sign-out behavior: blocked until a real user confirms their email or signs in; no existing auth users are available. Form validation, recovery entry, and mobile layout were checked.

# Availability calendar
- [x] Verified stronger X and strikethrough markings for actual Booking-blocked dates; the checkout date stays unmarked. All five availability tests pass.
- [x] Add Calendar beside Book now with a small, navigable calendar and an explicit unconnected status.
- [x] Import Booking availability from the securely stored export link. Verified four blocked ranges, a real blocked date in the calendar, date-only public responses, and failure UI; all five date/privacy tests pass.
- [ ] Netlify deployment: owner must add BOOKING_ICAL_URL with their export link to Netlify environment variables and redeploy; Lovable Cloud secrets do not automatically transfer to Netlify. The site must retain its server runtime for /api/availability.