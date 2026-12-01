# DutyHub API Contract

Base URL: `/api`. JSON uses camelCase. Dates are calendar dates in `YYYY-MM-DD` and are interpreted in Vietnam time (`Asia/Ho_Chi_Minh`).

Successful responses use `{ success: true, message, data, meta }`. Errors use `{ success: false, message, error: { code, details? } }`.

`GET /`, `GET /api`, and `GET /api/health` are public service checks. The health response reports MongoDB as `connected` only when Mongoose has an active connection.

## Authentication

Send `Authorization: Bearer <accessToken>` for protected endpoints. Roles are only `HR` and `USER`.

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/login` | Public; body `{ email, password }` |
| POST | `/auth/refresh-token` | Reserved; refresh-token rotation pending |
| POST | `/auth/logout` | Authenticated |
| GET | `/auth/me` | Authenticated |
| GET | `/users` | HR; query `page`, `limit`, `search`, `role`, `status` |
| GET | `/users/:id` | HR |
| POST | `/users` | HR; body `employeeCode`, `fullName`, `password`, optional `email`, `phone`, `address`, `department`, `role` |
| PATCH | `/users/profile/me` | Authenticated; optional profile fields |
| PATCH | `/users/:id/status` | HR; body `{ status: ACTIVE\|LOCKED\|INACTIVE }` |
| GET | `/duty-schedules` | Authenticated; query `date`, `from`, `to` |
| GET | `/duty-schedules/:id` | Authenticated |
| POST | `/duty-schedules` | HR; body `{ dutyDate, requiredCount }` |
| PATCH | `/duty-schedules/:id` | HR; body `{ requiredCount }` |
| DELETE | `/duty-schedules/:id` | HR; soft delete |
| POST | `/duty-schedules/:id/assign` | HR; body `{ personnelId }` |
| DELETE | `/duty-schedules/:id/assign/:personnelId` | HR |

Duty status is calculated from live assignments: `requiredCount = 0` or equal counts → `ENOUGH`; zero actual with a positive requirement → `EMPTY`; lower → `SHORTAGE`; higher → `EXCESS`.

HTTP errors include `401`, `403`, `404`, `409`, `422`, and `500`. Database failures must be surfaced as errors and never replaced with mock data.
