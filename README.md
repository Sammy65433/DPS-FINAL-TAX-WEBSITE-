# DPS Professional Tax Services — Website & Booking Platform

**Live:** https://www.dpstaxpro.com/

Full-stack web application for DPS Professional Tax Services and DPS Realty. Provides the public website, tax and real-estate booking, client authentication, document portal, appointment management, and a direct staff-facing connection to the DPS CRM.

## Tech Stack

### Frontend
- React (Vite), React Router DOM, React Icons, modular CSS

### Backend
- Node.js, Express, native MongoDB driver, JWT, CORS, dotenv, bcryptjs
- Real MongoDB collections; there is no mock or in-memory production database

### Services
- Resend (email), Groq (AI chat), Google Translate widget (en/es/fr/ht), Render hosting

## Applications & URLs

- Public website: https://www.dpstaxpro.com
- DPS booking API: https://dps-final-tax-website.onrender.com
- CRM frontend: https://www.dps-crm.com
- CRM backend: https://dps-crm-1.onrender.com

## Features

### Public Website
- Homepage: hero, stats, services, process, testimonials, contact, realty preview
- Service pages: Tax Prep, Notary, Immigration, Translation, Insurance, Copy & Fax, Business Services, Real Estate
- The Tax Preparation page follows the footer design system: Poppins card headings, lavender icons, gold→purple section bars, gold/teal/purple hero and CTA panels, and a serif page title
- Pricing page with service-specific booking buttons
- Contact page, FAQ, Moments, How It Works, Purpose, Taxpayer Resources
- Google Translate widget and dynamic ticker
- Updated DPS Assistant with current business information, suggested questions, conversation context, concise bullets/steps, safe website links, and mobile-friendly formatting
- Instant answers for hours, booking, realty, documents, pricing, contact details, and missing confirmation emails; Groq handles other questions and a useful DPS fallback remains available if Groq is unavailable
- Assistant now also answers rescheduling/cancellation (private manage link from the confirmation email), payment options (Venmo @DPSTax, Cash App $DPSTAX1811, Zelle/Apple Pay 862-766-1725), 2027 federal filing deadlines, what-to-bring checklists, walk-ins, languages, IRS e-file authorization, refund/transcript IRS tools, the RC Realty Group partner contact, and each individual service page
- Chat widget adds one-tap quick actions (Book, Pricing, Checklist, Upload, Call) plus new suggested questions for rescheduling, payments, deadlines, and checklists
- The office map below the contact form now sits in a branded frame: gold/teal/purple gradient border, dark teal-to-purple panel, lavender location icon, “Our Location / Visit DPS in Maplewood” serif title with a gold-to-purple bar, the street address, and a Get Directions button
- The Contacts page Office Information card now includes a small glowing Google Map (“Find Us in Maplewood”) with a gold/purple glow frame and an Open in Google Maps link
- Log In choice, client login, signup, and portal cards use the same opaque teal/purple branding: serif gold eyebrow and title with a gold-to-purple bar, lavender icons, Poppins labels, and gold-trimmed buttons; the Client Access and Staff Access cards have larger headings and clearer descriptions of what each portal does
- Fixed the client portal “Your Documents” panel becoming unreadable (white text on its original white background): it now uses a dark branded panel with visible headings, hints, links, file names, status messages, and a styled file-picker button
- Qwen is tried first because it is enabled for the current Groq project; GPT-OSS models remain fallbacks. A real Qwen response was verified, and the widget formats its bullets, numbered steps, bold text, and links correctly
- Customer privacy guidance in chat: no SSNs, passwords, banking details, or documents
- DPS branding (teal/purple/gold), responsive layouts, show-password auth controls
- Enlarged footer logo with a gold ring and shadow, larger Libre Baskerville DPS brand name, and an italic gold-tinted tagline
- Footer cards with gold/purple separator bars beneath Contact, Tax Season Hours, Off-Season Hours, and Service Area
- Contacts page reuses the footer brand treatment: larger gold-ringed logo, Libre Baskerville serif brand and tagline, lavender icons, and gold-to-purple separator bars under the heading and each information card
- The hero's “19+ Years Serving Maplewood, NJ” badge uses the same serif/gold/purple styling with a star icon
- The hero introduction paragraph shares that serif, gold text, and purple/gold accent card so the full hero brand block feels consistent
- The hero “19+ Years Serving Maplewood, NJ” badge is slightly larger, and the “IRS e-file Authorized” badge now has a larger serif label on a purple gradient highlight with a gold award icon
- The homepage stats strip uses brand colors: gold/teal/lavender icon badges, a gold-to-purple top accent bar on every card, gold numbers, and lavender labels
- The DPS ticker text is larger and the DPS logo now appears between every ticker item as a gold-ringed badge
- Ticker performance: the logo/item sequence is built once at module load, the static links are memoized so the 30-second clock update only re-renders the two live items, and the track uses `will-change: transform` for GPU-friendly scrolling (no Rust/WASM needed for a CSS marquee)
- What to Bring & FAQ page follows the same footer design system: serif gold eyebrow, gradient hero, Poppins section headings with lavender icons and gold-to-purple bars, gradient intake-form buttons, and lavender IRS resource icons
- FAQ content updates: the upcoming 2027 filing season (2026 returns) is listed first with season labels, plus new questions about booking, rescheduling/cancelling through the confirmation-email link, and secure document upload; the checklist adds 1099-K, 1099-DA, and 1099-G
- Services and Book Appointment pages now share that same serif/gold/lavender styling, section bars, gradient service cards, and gold-trimmed buttons
- Notary Public, Translation, Form Preparation Support, Copy & Fax, Other Services, Business Services, and the Real Estate intro/booking panels use the same design system: serif gold eyebrow, gradient hero with a gold-to-purple title bar, Poppins card headings, lavender icons, and gold-trimmed CTA panels
- Translation page cards now use more opaque teal/purple panels for readability, and the “Ready to Get Started?” CTA sits inside the page section so there is no white gap between the content and the CTA
- The Tax Preparation hero now matches the Translation hero: the same opaque teal/purple panel, 22px rounded corners, 980px width, and a serif gold intro paragraph at the same size
- Pricing and Contact pages now use that same opaque panel styling: serif gold eyebrow and intro, larger serif title with a gold-to-purple bar, Poppins group headings with lavender icons and section bars, and gold-trimmed cards, payment panel, and CTA buttons
- Taxpayer Resources, Client Feedback, About Us, Our Purpose, and Moments at DPS now use the same opaque teal/purple panels, serif gold hero copy, Poppins card headings, lavender icons, and gold-trimmed CTAs; their headings and hero intros are Title Cased
- Contact page tax-season hours now match the published schedule (Mon–Fri 9 AM–9 PM, Sat 10 AM–7 PM)

### Booking
- Tax and real-estate appointments with service selection and client details
- Dynamic office hours:
  - Tax season (February–April): Monday–Friday 9 AM–9 PM; Saturday 10 AM–7 PM
  - Off-season: Monday–Saturday 10 AM–6 PM
  - Sunday: no online slot booking; contact the office
- 15-minute public slots, same-day future-time booking, exact-start-time conflict blocking
- Published Saturday hours are consistent across the public form, staff availability, and manage-appointment rescheduling
- Availability is always rechecked by the server at submission; the browser's slot list is never trusted as the final authority
- Staff-blocked times are included in both displayed availability and final create/update conflict checks
- Public realty form loads live DPS Realty availability instead of a static time list
- Realty submissions validate required client fields, service, date, time, duration, meeting format, office hours, and future-time rules
- Realty availability includes both the separate `realty_appointments` collection and DPS Realty blocks in the tax appointment collection
- Pending and confirmed realty requests block their slots, preventing duplicate realty submissions
- Pre-filled booking form from pricing/service pages

### Manage My Appointment
- Private manage-link lookup, reschedule, and cancellation
- Same-slot rescheduling correctly excludes the current appointment from conflicts
- Compatible with MongoDB driver 7 result shapes (`findOneAndUpdate`/`findOneAndDelete` return the document directly)
- Legacy `{ value: document }` results remain supported through `Backend/utils/mongoResult.js`
- Reschedule/cancel email notifications include the appointment details

### Client Portal
- Client signup/login/confirm/forgot/reset password
- Document upload (≤5MB, PDF/JPG/PNG) stored in MongoDB
- Staff document access through protected routes
- DPS branding and Google Translate on client-facing pages

### Realty Email Notifications
- Request emails include service, date, and time
- Update emails include the new date and time
- Cancellation emails are sent for realty cancellations
- A saved booking still succeeds if email delivery fails
- Booking API responses include `confirmationEmailSent`; the customer sees a clear “booked, but email could not be sent” message instead of a silent email failure
- Customer and office email calls are handled separately so one failure does not prevent the other
- If `RESEND_API_KEY` is absent, the API starts without crashing and email sending is skipped; production uses the real Resend client when configured
- Fixed the shared email helper so confirmation, reschedule, update, and cancellation messages are actually delivered through Resend; live sends for all four message types were verified with real API responses

## CRM Connection

Bookings are not copied into a mock CRM database. The CRM uses its authenticated staff proxy to call this API with `X-DPS-Staff-Key`:

1. A client submits a tax or realty booking on the DPS website.
2. This API validates availability and writes the booking to real MongoDB (`appointments` or `realty_appointments`).
3. The CRM requests `/api/staff/appointments` or `/api/staff/realty-appointments` on its backend.
4. The CRM backend forwards the request to this API using the shared staff API key.
5. The booking appears in the CRM calendar with a normalized `id`.
6. CRM edit/confirm/cancel actions call the matching tax or realty endpoint, and realty bookings can be imported as CRM contacts.

Realty list responses now normalize MongoDB `_id` to `id`, matching tax responses and allowing CRM actions to target the correct record.

### Backend Routes
- Customer authentication and document routes
- Public tax availability/create/manage routes
- Staff tax list/create/update/cancel/archive/delete/block routes
- Public realty create and email confirm/cancel routes
- Staff realty list/create/update/confirm/cancel/archive/delete routes
- AI chat endpoint (Groq)
- Best-effort DPS signup → CRM contact registration

## Testing

### Fast rule tests (no database)

```bash
cd Backend
npm test
```

Covers published office hours, exact-start conflicts, EST/EDT future-time handling, MongoDB 7 versus legacy update-result normalization, Assistant business guidance, missing-email help, valid booking/document links, payment/deadline/rescheduling/checklist answers, service-question routing, input validation, and fallback behavior when Groq is unavailable. **14 tests pass.**

### Real DPS + real CRM + real MongoDB integration test

```bash
cd Backend
npm run test:booking:real
```

This test uses the actual DPS app, actual CRM app and proxies, real MongoDB connections, and a real active CRM staff account. It does **not** use a mock database.

The test:
- Creates uniquely labeled tax and realty bookings
- Verifies both are present in MongoDB and visible through the real CRM staff endpoints
- Verifies duplicate realty submission is rejected
- Imports a realty booking into a real CRM contact and deletes that test contact
- Confirms staff-blocked time rejects public booking
- Exercises manage-link lookup, same-slot reschedule, and cancellation
- Exercises realty edit, confirm, and cancel through the CRM proxy
- Deletes the test bookings and verifies no labeled test data remains

Safety behavior:
- Only records carrying the unique test-run label are eligible for cleanup
- Email delivery is suppressed during the test so customers and the office do not receive test messages
- CRM background campaign/birthday/drip schedulers are disabled with `CRM_DISABLE_SCHEDULERS=true`; production schedulers are unchanged
- A DNS fallback in the test runner works around local macOS/Atlas `getaddrinfo` failures without changing production DNS or database behavior

**Verified:** the complete real integration flow passes, including cleanup.

## Deployment

Two Render services (frontend static site + backend web service).

Important environment variables:
- `MONGODB_URI`
- `JWT_SECRET`
- `DPS_STAFF_API_KEY`
- `RESEND_API_KEY`
- `OFFICE_NOTIFICATION_EMAIL`
- `BASE_URL`
- `FRONTEND_URL`
- `GROQ_API_KEY`
- `CRM_BACKEND_URL`
- `CRM_LINK_REDEEM_KEY`


