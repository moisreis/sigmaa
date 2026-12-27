# SIGMAA

SIGMAA is a school management platform built with Payload CMS and Next.js for academic administration, teacher workflows, and student/guardian portals.

It covers enrollment, attendance, assessments, exams, academic-risk monitoring, official document issuance, and internal communication, with role-based access control.

## Stack

- Next.js (App Router) + React
- Payload CMS 3
- PostgreSQL
- TypeScript
- SCSS Modules

## Roles and access

- **Administrator**: configures the institution, academic periods, subjects, school classes, users, teaching assignments, and enrollments; reviews risk alerts; accesses audit logs.
- **Teacher**: uses the admin panel (`/admin`) to manage assessments, grades, attendance, exams, questions, and announcements for their own assignments.
- **Student**: signs in to the portal (`/sign-in`) with registration number + password to view subjects, grades, attendance, announcements, documents, and profile.
- **Guardian**: signs in to the portal (`/sign-in`) with registration number + password to follow linked students, announcements, messages, and notifications.

## Main modules

- **Core records**: institution, academic periods, subjects, school classes, users, and teacher-subject-class assignments.
- **Enrollments**: one active enrollment per student; the student's current class is resolved from the active enrollment.
- **Gradebook**: assessments, grades, and attendance with academic-period validation and class/student checks.
- **Exams**: question bank, exam assembly, exam PDF, answer key, shuffled versions, and grade consolidation.
- **Academic risk**: risk alerts based on average grade and attendance, administrative review with justification, and guardian notifications.
- **Documents**: report card, enrollment declaration, and school transcript PDFs with the institution's visual identity.
- **Communication**: class announcements, guardian-teacher messages, and notifications.

## Project structure

```text
collections/                 # Payload collections (schema, access, hooks)
domains/                     # Domain business rules (DDD)
  <domain>/
    domain/                  # pure entities, policies, calculations
    application/             # use cases
    infrastructure/          # repositories/adapters/PDF
src/app/(payload)/           # Payload admin and /api routes
src/app/(frontend)/          # Web portal (student/guardian)
components/                  # Portal UI and admin components
```

Naming conventions under `domains/` are enforced by ESLint (`*-domain.ts`, `*-use-case.ts`, `*-action.ts`, `*-repository.ts`, `*-adapter.ts`, `*-pdf.ts`, `*-policy.ts`, `*-kernel.ts`).

## Setup

### Prerequisites

- Node.js `22.23.5+` (or a compatible version defined in `package.json`)
- PostgreSQL

### Environment variables

Create a `.env` file at the project root:

```env
DATABASE_URL=postgres://user:password@host:5432/sigmaa
PAYLOAD_SECRET=a-secure-secret-key
```

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Local URLs:

- Payload admin: `http://localhost:3000/admin`
- Portal (student/guardian): `http://localhost:3000/sign-in`

On the first run with an empty database, Payload shows the first administrator creation screen.

## Scripts

```bash
npm run dev               # development server
npm run build             # production build
npm run start             # start production build
npm run lint              # ESLint
npm run generate:types    # generate payload-types.ts
npm run generate:importmap
npm run styles:build      # compile portal SCSS
npm run styles:watch      # watch portal SCSS
```

## Notes

- This project currently has no automated test suite.
- Record codes (period, class, assignment, assessment, exam, etc.) are generated automatically to reduce manual input.
- A student's class is determined by their active enrollment.
