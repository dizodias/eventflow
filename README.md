# EventFlow

[![CI](https://github.com/dizodias/eventflow/actions/workflows/ci.yml/badge.svg)](https://github.com/dizodias/eventflow/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3-6DB33F?logo=springboot)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)

[🇧🇷 Leia em português](README.pt-BR.md)

Full-stack event management platform: admins create events and participants, users sign up for events, and the API enforces the business rules (capacity, duplicates, events that already ended). Seeded with the FIFA World Cup 2026 match schedule.

## Business rules

Registration goes through [`RegistrationService`](backend/src/main/java/com/eventmanagement/service/RegistrationService.java), which rejects:

- events or participants that do not exist (`404`)
- events that already started or ended
- a participant registering twice for the same event (also guarded by a unique constraint in the database)
- registrations once the event is at capacity

Each rule is covered by unit tests with JUnit 5 + Mockito.

## Stack

- **Backend:** Java 21, Spring Boot 3, Spring Data JPA, Spring Security (JWT), H2 / MySQL
- **Frontend:** React 19, TypeScript, Vite, Zustand, React Hook Form, Zod, i18next

## User Preferences

The frontend supports:

- **Theme:** Light / Dark (defaults to system preference on first visit)
- **Language:** Portuguese (PT-BR) (default) / English

Preferences are stored in `localStorage` and can be toggled from the navbar or login page.

## Prerequisites

- Java 21+
- Node.js 20+

## Quick Start

### First-time setup

Install dependencies for the frontend and for the root dev runner:

```bash
cd frontend
npm install
cd ..
npm install
```

On Windows (PowerShell):

```powershell
cd frontend
npm install
cd ..
npm install
```

### Run both services (recommended)

From the project root:

```bash
npm run dev
```

This command:

1. Prints the ASCII startup banner
2. Starts the **backend** at `http://localhost:8080`
3. Starts the **frontend** at `http://localhost:5173` (Vite proxies `/api` to the backend)

Logs are prefixed with `[backend]` and `[frontend]`. Press `Ctrl+C` to stop both.

### Run services separately

**Backend only**

```bash
cd backend
./mvnw spring-boot:run
```

Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Frontend only**

```bash
cd frontend
npm run dev
```

## Demo Accounts

| Login | Password | Role |
|-------|----------|------|
| admin | admin123 | ADMIN |
| user  | user123  | USER  |

## API Endpoints

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/login` | Public |
| GET | `/api/eventos` | Authenticated |
| GET | `/api/eventos/{id}` | Authenticated |
| POST | `/api/eventos` | ADMIN |
| PUT | `/api/eventos/{id}` | ADMIN |
| DELETE | `/api/eventos/{id}` | ADMIN |
| GET | `/api/eventos/{id}/participantes` | Authenticated |
| GET | `/api/participantes` | Authenticated |
| GET | `/api/participantes/{id}` | Authenticated |
| POST | `/api/participantes` | ADMIN |
| PUT | `/api/participantes/{id}` | ADMIN |
| DELETE | `/api/participantes/{id}` | ADMIN |
| GET | `/api/participantes/{id}/eventos` | Authenticated |
| POST | `/api/inscricoes` | ADMIN |
| GET | `/api/me/eventos` | Authenticated |
| POST | `/api/me/eventos/{eventId}` | Authenticated |
| DELETE | `/api/me/eventos/{eventId}` | Authenticated |
| GET | `/api/me/profile` | Authenticated |
| PUT | `/api/me/profile` | Authenticated |
| PUT | `/api/me/password` | Authenticated |
| PUT | `/api/me/profile-picture` | Authenticated |

## Profiles

- **dev** (default): H2 in-memory database with seed data
- **prod**: MySQL — set `SPRING_PROFILES_ACTIVE=prod` and configure:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_management
DB_USERNAME=root
DB_PASSWORD=root
JWT_SECRET=your-256-bit-secret
CORS_ORIGINS=http://localhost:5173
```

## Project Structure

```
backend/     Spring Boot REST API
frontend/    React SPA with glassmorphism UI
scripts/     Dev runner (banner + backend launcher)
package.json Root npm scripts (`npm run dev`)
```

## Tests and CI

```bash
cd backend && ./mvnw test        # JUnit 5 + Mockito
cd frontend && npm run lint && npm run build
```

GitHub Actions runs the backend tests and the frontend lint and build on every push.

