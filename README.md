# Shree Event Karodo

A small event discovery and seat-booking web application built with Node.js, Express and PostgreSQL.

## Features

- Browse upcoming events and filter by category.
- Book between 1 and 10 seats.
- View remaining seat availability.
- Store events and bookings in PostgreSQL.
- Prevent overbooking with a database transaction and row-level lock.
- Health endpoint at `GET /health`.

## Requirements

- Node.js 18 or later
- PostgreSQL 14 or later

## Run locally

1. Clone the repository and enter the project directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local PostgreSQL database and user, then copy the example environment file:

   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Example:

   ```env
   PORT=3000
   DATABASE_URL=postgresql://eventhub_user:your_password@localhost:5432/eventhub
   ```

5. Start the application:

   ```bash
   npm start
   ```

   The application creates its tables and inserts sample events on first startup.

6. Open `http://localhost:3000`.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Application liveness check |
| GET | `/api/events` | List events |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings?email=name@example.com` | List bookings for an email |

Example booking request:

```json
{
  "eventId": 1,
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "seats": 2
}
```

## Run tests

```bash
npm test
```

The health endpoint test uses Jest and Supertest and does not require a running database.

## Docker and CI/CD

Dockerfile, `.dockerignore`, Docker Compose and the GitHub Actions workflow are intentionally left for the project owner to implement as part of the assignment.

## Problems faced and solutions

- **Avoiding duplicate/overbooked seats:** Booking runs inside a PostgreSQL transaction and locks the selected event row until the booking and seat update are committed.
- **Keeping credentials out of source control:** The application reads its database connection string from `DATABASE_URL`; `.env` is ignored by Git and `.env.example` contains only a placeholder.
- **Testing without a database:** The liveness endpoint is independent of PostgreSQL, so its automated test can run in CI without provisioning a database.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default: `3000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `DB_SSL` | Set to `true` for hosted PostgreSQL providers that require SSL |


## Event catalogue

On startup, the app creates the event tables and inserts any missing catalogue entries. The catalogue contains more than 60 sample experiences across Music, Design, Business, Food, Culture, Technology and Wellness. Existing event rows and bookings are preserved; duplicate catalogue titles are not inserted again.
