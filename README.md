# FOXDEV ProjectFlow

**A modern, full-stack project management and team collaboration platform.**

FOXDEV ProjectFlow is a SaaS project management application designed to help individuals and teams organize projects, manage tasks, track progress, and collaborate through a centralized workspace.

The application features a premium dark interface with violet accents, responsive layouts, and a full-stack architecture built with React, TypeScript, Node.js, Express, and PostgreSQL.

---

## Project Status

**Current Development Stage: Step 9.2 — Authentication Context Complete**

The project is being developed incrementally, with each development stage tested, committed, and pushed to GitHub.

### Completed Development

- [x] Step 1 — GitHub repository and Codespaces setup
- [x] Step 2 — Project directory structure
- [x] Step 3 — NPM workspaces and dependencies
- [x] Step 4 — React frontend foundation and dashboard
- [x] Step 5 — Express backend foundation and health endpoint
- [x] Step 6 — Prisma ORM and database schema
- [x] Step 7 — PostgreSQL configuration and initial migration
- [x] Step 8 — Backend authentication and protected API
- [x] Step 9.1 — Frontend API and authentication services
- [x] Step 9.2 — React authentication context and session provider

### Currently In Development

**Step 9.3 — Login and Registration Pages**

Planned work includes:
- Login interface
- Registration interface
- Form validation
- Authentication error handling
- Connection to the backend authentication endpoints

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Tailwind CSS | Styling |
| React Router | Application navigation |
| Axios | API communication |
| TanStack React Query | Server-state management |
| React Hook Form | Form management |
| Zod | Data validation |
| Lucide React | Icons |
| Recharts | Data visualization |
| dnd-kit | Drag-and-drop functionality |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express 5 | REST API framework |
| TypeScript | Type safety |
| Prisma ORM | Database access |
| PostgreSQL 16 | Relational database |
| JSON Web Tokens | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin configuration |
| Cookie Parser | Cookie handling |

### Development and Infrastructure

- GitHub
- GitHub Codespaces
- GitHub Actions
- Docker Compose
- npm workspaces
- Prettier
- TypeScript compiler

---

## Application Architecture

FOXDEV ProjectFlow uses a frontend/backend architecture.

```text
FOXDEV ProjectFlow
│
├── Frontend
│   ├── React
│   ├── TypeScript
│   ├── Tailwind CSS
│   └── Axios
│
├── Backend
│   ├── Node.js
│   ├── Express
│   ├── REST API
│   ├── JWT Authentication
│   └── Prisma ORM
│
└── Database
    └── PostgreSQL
```

The frontend communicates with the backend through REST API endpoints.

Authentication uses HTTP-only cookies to store JWT session tokens.

---

## Project Structure

```text
FOXDEV-Project-Flow/
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
│
├── client/
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── projectService.ts
│   │   │   └── taskService.ts
│   │   ├── types/
│   │   │   ├── auth.ts
│   │   │   ├── project.ts
│   │   │   ├── task.ts
│   │   │   └── team.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── server/
│   ├── prisma/
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   └── env.ts
│   │   ├── controllers/
│   │   │   └── authController.ts
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts
│   │   │   ├── errorMiddleware.ts
│   │   │   └── validateRequest.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   └── authService.ts
│   │   ├── types/
│   │   │   └── express.d.ts
│   │   ├── utils/
│   │   │   ├── AppError.ts
│   │   │   └── asyncHandler.ts
│   │   ├── validators/
│   │   │   └── authValidator.ts
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
├── scripts/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.base.json
└── README.md
```

---

## Frontend Implementation

The frontend currently contains a premium dark dashboard interface.

### Design

- Dark charcoal background
- Electric violet accent colors
- Glass-style interface elements
- Responsive layout
- Project progress indicators
- Dashboard statistics
- Recent activity section
- Sidebar navigation

### API Service

Location:

`client/src/services/api.ts`

Axios is configured with:

- `/api` as its base URL
- JSON request headers
- `withCredentials: true` for cookie-based authentication

### Authentication Service

Location:

`client/src/services/authService.ts`

Available operations:

| Function | API Endpoint | Purpose |
|---|---|---|
| register | POST `/auth/register` | Create an account |
| login | POST `/auth/login` | Authenticate a user |
| getCurrentUser | GET `/auth/me` | Retrieve authenticated user |
| logout | POST `/auth/logout` | End the session |

### Authentication Types

Location:

`client/src/types/auth.ts`

Defines TypeScript interfaces for:

- User
- AuthResponse
- ApiMessageResponse
- RegisterCredentials
- LoginCredentials

### Authentication Context

Location:

`client/src/context/AuthContext.tsx`

The React authentication provider manages:

- Current user state
- Authentication loading state
- Authentication status
- Login function
- Registration function
- Logout function
- Current-user refresh
- Initial session verification

The provider is connected to the React application through `client/src/main.tsx`.

---

## Backend Implementation

The Express backend provides the REST API.

### Server Configuration

- Express 5
- Environment-variable validation
- Helmet security middleware
- CORS with credentials
- JSON request parsing
- Cookie parsing
- API rate limiting
- Centralized error handling

### Health Endpoint

```http
GET /api/health
```

Example response:

```json
{
  "success": true,
  "message": "FOXDEV ProjectFlow API is running.",
  "service": "FOXDEV ProjectFlow API",
  "timestamp": "2026-12-04T21:08:23.000Z"
}
```

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Retrieve current user |

### Authentication Security

- Passwords are hashed using bcrypt.
- JWT tokens are signed using a server-side secret.
- Tokens are stored in HTTP-only cookies.
- Cookies use secure settings in production.
- Protected routes require valid authentication.
- Expired or missing authentication tokens are rejected.
- Registration validates incoming data.
- Duplicate email addresses are rejected.

---

## Database

FOXDEV ProjectFlow uses PostgreSQL 16 with Prisma ORM.

### Database Models

The Prisma schema includes:

| Model | Purpose |
|---|---|
| User | User accounts |
| Project | Project information |
| ProjectMember | Project membership and roles |
| Task | Project tasks |
| Comment | Task comments |
| Activity | Project activity records |

### Database Enums

- ProjectStatus
- ProjectRole
- TaskStatus
- TaskPriority

### Database Configuration

Database connection settings are stored in:

`server/.env`

Example configuration:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/projectflow?schema=public"
```

Never commit `.env` files or expose database passwords and authentication secrets.

---

## Running the Application

### Requirements

- Node.js
- npm
- Docker
- Git
- PostgreSQL through Docker Compose

### Install Dependencies

From the repository root:

```bash
npm install
```

### Start PostgreSQL

```bash
docker compose up -d
```

### Start the Backend

```bash
npm run dev --workspace=server
```

The backend runs on:

`http://localhost:4000`

### Start the Frontend

Open a second terminal:

```bash
npm run dev --workspace=client
```

The frontend runs on:

`http://localhost:5173`

### Test Backend Health

```bash
curl http://localhost:4000/api/health
```

---

## Available Development Commands

Run these commands from the repository root.

| Command | Description |
|---|---|
| `npm run dev` | Start development applications |
| `npm run dev:client` | Start frontend |
| `npm run dev:server` | Start backend |
| `npm run build` | Build application workspaces |
| `npm run typecheck` | Run TypeScript checks |
| `npm run format` | Format source files |
| `npm run format:check` | Check formatting |

### Server Database Commands

```bash
npm run db:format --workspace=server
npm run db:validate --workspace=server
npm run db:generate --workspace=server
npm run db:migrate --workspace=server
npm run db:status --workspace=server
```

---

## Git Workflow

Development is performed in the GitHub repository:

**Repository:** FOXDEV-Project-Flow

**GitHub:** https://github.com/foxsboi37/FOXDEV-Project-Flow

**Branch:** `main`

Every completed development stage is committed and pushed to GitHub.

Example:

```bash
git add .
git commit -m "Describe completed development step"
git push origin main
```

---

## Planned Features

The following features are planned for future development:

### Authentication
- [x] Backend registration
- [x] Backend login
- [x] Backend logout
- [x] Protected authentication endpoint
- [x] Frontend API services
- [x] React authentication context
- [ ] Login page
- [ ] Registration page
- [ ] Protected frontend routes
- [ ] Authentication-aware dashboard

### Project Management
- [ ] Create and edit projects
- [ ] Delete projects
- [ ] Project overview pages
- [ ] Project progress tracking
- [ ] Project membership management

### Task Management
- [ ] Create and edit tasks
- [ ] Task assignments
- [ ] Task priorities
- [ ] Task deadlines
- [ ] Kanban task boards
- [ ] Drag-and-drop task organization

### Team Collaboration
- [ ] Team invitations
- [ ] User roles and permissions
- [ ] Task comments
- [ ] Activity feed
- [ ] Team member management

### Dashboard and Reporting
- [ ] Live dashboard statistics
- [ ] Project analytics
- [ ] Task completion reports
- [ ] Scheduling
- [ ] Notifications

### Deployment
- [ ] Production database hosting
- [ ] Backend hosting
- [ ] Frontend deployment
- [ ] Production environment configuration
- [ ] End-to-end testing

---

## Important Security Notes

- Never commit `.env` files.
- Never expose JWT secrets.
- Never store passwords in plain text.
- Use HTTPS in production.
- Keep authentication cookies HTTP-only.
- Use separate development and production credentials.
- Review dependencies and security updates regularly.

---

## Development Philosophy

FOXDEV ProjectFlow is being developed through incremental, tested stages.

Each stage follows this workflow:

1. Implement the feature.
2. Run TypeScript checks.
3. Run the production build.
4. Test functionality.
5. Commit changes.
6. Push changes to GitHub.
7. Continue to the next development stage.

The goal is to build a maintainable, secure, scalable, and professional full-stack SaaS application.

---

**FOXDEV ProjectFlow**

*Organize work. Build momentum. Get things done.*

## Running the Application

### One-Command Startup

FOXDEV ProjectFlow includes a startup script that launches the complete local development environment with one command.

From the repository root, run:

```bash
./scripts/start-dev.sh
```

The script automatically:

1. Starts the PostgreSQL database using Docker Compose.
2. Starts the Express backend development server.
3. Starts the React frontend development server.

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000 |
| API Health Check | http://localhost:4000/api/health |
| PostgreSQL | localhost:5432 |

### Stopping the Application

Press `CTRL+C` in the terminal to stop the frontend and backend development servers.

To stop the PostgreSQL database as well, open another terminal and run:

```bash
docker compose down
```

### Starting Individual Services

To start PostgreSQL separately:

```bash
docker compose up -d
```

To start the frontend and backend using the npm development script:

```bash
npm run dev
```

To start only the frontend:

```bash
npm run dev:client
```

To start only the backend:

```bash
npm run dev:server
```

### Development Startup Requirements

Before starting the application, make sure:

- Docker is available in the Codespace.
- Project dependencies have been installed with `npm install`.
- The backend environment file `server/.env` exists and contains the required configuration.
- PostgreSQL is accessible through the configured `DATABASE_URL`.

The recommended way to start development is:

```bash
./scripts/start-dev.sh
```