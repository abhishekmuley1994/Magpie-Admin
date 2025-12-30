# Magpie Admin

## Overview

Magpie Admin is an AI governance and content policy management platform. It enables administrators to create and manage content moderation policies, configure LLM judges for automated content evaluation, review flagged content, manage team roles and permissions, and track all system actions through audit logs. The platform is designed for enterprise content compliance, factuality checking, and security policy enforcement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization on dashboards

The frontend follows a project-scoped architecture where users first select a project, then access project-specific resources (policies, reviews, audit logs, team, settings) through a sidebar navigation layout.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api/` prefix
- **Build System**: Vite for frontend, esbuild for server bundling
- **Development**: tsx for TypeScript execution, Vite dev server with HMR

Routes are organized in `server/routes.ts` with a shared API contract defined in `shared/routes.ts` using Zod schemas for type-safe request/response validation.

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema-to-Zod type generation
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit with `db:push` command for schema sync

Key tables: `projects`, `user_profiles`, `policies`, `llm_configs`, `reviews`, `audit_logs`, `users`, `sessions`

### Authentication
- **Provider**: Replit Auth via OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Auth Flow**: Passport.js with OIDC strategy
- **Session Duration**: 7 days with secure HTTP-only cookies

Auth is implemented in `server/replit_integrations/auth/` with mandatory `users` and `sessions` tables for Replit Auth integration.

### Project Structure
```
client/           # Frontend React application
  src/
    components/   # Reusable UI components
    hooks/        # Custom React hooks for data fetching
    pages/        # Route page components
    lib/          # Utilities and query client setup
server/           # Backend Express application
  replit_integrations/auth/  # Authentication module
shared/           # Shared types, schemas, and API contracts
  models/         # Database model definitions
  schema.ts       # Drizzle table definitions
  routes.ts       # API contract with Zod schemas
```

## External Dependencies

### Database
- PostgreSQL database (connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe database queries
- connect-pg-simple for session persistence

### Authentication
- Replit Auth (OpenID Connect provider)
- Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables

### UI Libraries
- Radix UI primitives for accessible components
- Tailwind CSS for styling
- Recharts for dashboard visualizations
- date-fns for date formatting

### Build Tools
- Vite for frontend bundling and development
- esbuild for production server bundling
- TypeScript for type checking across the stack