# ShiftSync — Enterprise Workforce Management System

A production-ready IT roster and shift management platform.
**Java 21 + Spring Boot 3.3 + React 18 + TypeScript + PostgreSQL 16 + Redis + Docker**

The application starts **completely empty**. On first launch, a 6-step Setup Wizard
walks you through creating your organization, departments, teams, shift templates,
and leave policies — exactly like a real enterprise deployment.

---

## Quick Start (Docker — Recommended)

```bash
git clone <your-repo-url> shiftsync
cd shiftsync
cp .env.example .env          # edit and set secure passwords
docker compose up -d --build
```

Or use the helper script:
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Then open:
- **App**: http://localhost:3000
- **API docs (Swagger)**: http://localhost:8080/api/swagger-ui.html
- **Health check**: http://localhost:8080/actuator/health

On first visit you'll be redirected to the Setup Wizard automatically.

---

## Local Development (without Docker)

### Prerequisites
- Java 21+, Maven 3.9+
- Node.js 20+
- PostgreSQL 16+, Redis 7+

### 1. Database
```bash
psql postgres -c "CREATE USER shiftsync WITH PASSWORD 'ShiftSync@2025!';"
psql postgres -c "CREATE DATABASE shiftsync OWNER shiftsync;"
```

### 2. Backend
```bash
cd backend
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/shiftsync
export SPRING_DATASOURCE_USERNAME=shiftsync
export SPRING_DATASOURCE_PASSWORD='ShiftSync@2025!'
export SPRING_DATA_REDIS_HOST=localhost
export APP_JWT_SECRET=local-dev-secret-minimum-32-characters-long
mvn spring-boot:run
```
Backend runs at **http://localhost:8080**. Flyway auto-creates the schema on startup.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at **http://localhost:3000** with hot reload.

---

## Project Structure

```
shiftsync/
├── backend/                    Spring Boot 3.3 / Java 21
│   ├── src/main/java/com/shiftsync/
│   │   ├── entity/              JPA entities (Organization, User, Team...)
│   │   ├── repository/          Spring Data JPA repositories
│   │   ├── service/ + impl/     Business logic
│   │   ├── controller/          REST endpoints
│   │   ├── dto/request|response/ Validated request/response records
│   │   ├── security/            JWT auth filter, JwtUtil, UserDetailsService
│   │   ├── config/               SecurityConfig, OpenApiConfig
│   │   └── exception/            GlobalExceptionHandler
│   ├── src/main/resources/
│   │   ├── application.yml      All config — reads from env vars
│   │   └── db/migration/        Flyway SQL (V1__init_schema.sql)
│   └── src/test/                JUnit 5 tests
│
├── frontend/                   React 18 + TypeScript + Vite
│   └── src/
│       ├── api/                 Axios clients per resource
│       ├── store/                Zustand auth/theme store
│       ├── components/layout/    AppLayout (sidebar + topbar)
│       └── pages/
│           ├── auth/             Login
│           ├── setup/            6-step Setup Wizard
│           ├── dashboard/        KPI dashboard
│           ├── team/             Team directory + Departments
│           ├── roster/           Monthly roster grid
│           ├── leaves/           Leave policies
│           └── settings/         Shift templates, leave policies, notifications
│
├── docker-compose.yml          Full stack orchestration
├── .env.example                 Environment template
├── nginx/                       Production reverse-proxy config
└── scripts/                     setup.sh, backup.sh, reset.sh
```

---

## Environment Variables

Copy `.env.example` → `.env` and set:

| Variable | Required in Prod | Notes |
|---|---|---|
| `POSTGRES_PASSWORD` | **Critical** | Change from default |
| `JWT_SECRET` | **Critical** | `openssl rand -hex 32` |
| `REDIS_PASSWORD` | Recommended | |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | For email | Gmail App Password works |
| `FRONTEND_URL` | Yes | Used for CORS allow-origin |
| `VITE_API_URL` | Yes | Frontend → backend URL |

---

## Testing

```bash
# Backend
cd backend && mvn test

# Frontend
cd frontend && npm test
npx tsc --noEmit     # type check
npm run build        # production build check
```

---

## API Reference

Full interactive docs: `http://localhost:8080/api/swagger-ui.html`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | None | Login, returns JWT |
| GET  | `/api/setup/status` | None | Setup progress |
| POST | `/api/setup/initialize` | None | Create org + admin |
| POST | `/api/setup/departments` | Token | Step 2 |
| POST | `/api/setup/teams` | Token | Step 3 |
| POST | `/api/setup/shift-templates` | Token | Step 4 |
| POST | `/api/setup/leave-policies` | Token | Step 5 |
| POST | `/api/setup/complete` | Token | Step 6 — unlocks dashboard |
| GET/POST | `/api/users` | Token | List / create employees |
| PUT  | `/api/users/{id}/deactivate` | Token | Deactivate employee |
| GET  | `/api/dashboard` | Token | KPI counts |
| GET/POST | `/api/org/departments` | Token | Ongoing department CRUD |
| GET/POST | `/api/org/teams` | Token | Ongoing team CRUD |
| GET/POST | `/api/org/shift-templates` | Token | Ongoing shift CRUD |
| GET/POST | `/api/org/leave-policies` | Token | Ongoing leave policy CRUD |

---

## Production Deployment Checklist

- [ ] Changed `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `JWT_SECRET` from defaults
- [ ] `JWT_SECRET` is 64+ random characters (`openssl rand -hex 32`)
- [ ] Real SMTP credentials configured
- [ ] `FRONTEND_URL` / `APP_URL` point to your real domain
- [ ] HTTPS enabled (Let's Encrypt / ACM)
- [ ] PostgreSQL and Redis ports NOT exposed to the public internet
- [ ] `.env` is in `.gitignore` and never committed
- [ ] Database backups scheduled (`scripts/backup.sh` via cron)

---

## License

Proprietary — internal enterprise use.
