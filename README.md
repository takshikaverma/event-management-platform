# Event Management & Registration Platform

A MERN application for organizations to create and publish events, build event landing pages and registration forms, manage ticket capacity, and review participants.

## Tech stack
- React + Vite: frontend UI and routing
- Node.js + Express: REST API
- MongoDB + Mongoose: document database for flexible event sections and dynamic form fields
- JWT + bcrypt: authentication and password hashing
- Axios: frontend API client

MongoDB was selected because landing page sections and registration form fields vary by event. Embedded arrays make it straightforward to store each event's page configuration.

## Run locally

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Set MONGO_URI and a long random JWT_SECRET in .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173 and API at http://localhost:5000.

## Main API routes
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`
- GET/POST `/api/events`
- GET/PUT/DELETE `/api/events/:id`
- PATCH `/api/events/:id/publish`
- GET `/api/events/public/:slug`
- POST `/api/registrations/public/:slug`
- GET `/api/events/:id/participants`
- GET `/api/events/:id/stats`
- GET `/api/registrations/:eventId/export`

## Security notes
- Passwords are hashed with bcrypt.
- Organizer API routes require a JWT.
- Event and participant queries are scoped by the authenticated organization ID on the server.
- Never commit `.env`; use `.env.example` as a template.
- For production, use HTTPS and preferably store JWTs in secure, httpOnly cookies with CSRF protection. Add rate limiting and stricter schema validation before public launch.

## Implemented in this starter
- Organization signup/login
- Event create/list/update/delete
- Event page sections and preview
- Dynamic registration fields and basic required/email/phone validation
- Ticket categories and capacity checks
- Publish/unpublish and public event page
- Participant list, search and CSV export
- Basic dashboard and responsive layout

## Not yet implemented / known limitations
- Confirmation email provider integration (Nodemailer/Resend)
- Registration start/end enforcement per ticket category
- Image file upload (this starter accepts image URLs)
- Drag-and-drop section ordering
- Advanced registration filters and registrations-over-time chart
- Platform-owner admin panel
- Full race-condition-safe seat reservation using MongoDB transactions/atomic counters
- Automated test suite

## Demo flow
1. Register an organization.
2. Create an event.
3. Add landing page sections, form fields and ticket categories.
4. Save and publish.
5. Open the public event URL `/event/:slug` in a private/incognito browser.
6. Register as a participant.
7. Return to organizer dashboard and open Participants; export CSV.

## Assumptions
- All tickets are free; no payment gateway is needed.
- An organization account represents one organizer workspace.
- A participant's email can register only once per event.
- Public events are accessible by readable unique slugs.
