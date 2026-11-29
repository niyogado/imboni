# iMBONi – School Management & Monitoring System

**A Digital Platform for Academic Performance, Student Discipline, Attendance, and School Administration**

---

## 1. Project Overview

**iMBONi** is a web-based School Management and Monitoring System designed to improve communication, accountability, student supervision, and administrative efficiency within educational institutions.

The system provides school administrators and authorized staff with centralized tools to manage student information, monitor academic performance, record attendance, manage disciplinary incidents, administer school rules and sanctions, and handle student permissions.

iMBONi aims to establish a transparent relationship between school administration, teachers, and students through organized digital records and accessible reporting.

### Main Objectives

- Digitize student management and school administrative processes.
- Monitor students' academic performance.
- Improve student discipline and conduct management.
- Record and monitor student attendance.
- Manage student permissions and authorized absences.
- Establish configurable school rules and disciplinary sanctions.
- Generate printable school documents and reports.
- Maintain accountability through user permissions and audit logs.

---

## 2. System Architecture

iMBONi follows a client-server architecture.

| Component | Technology |
|---|---|
| Frontend | React.js + TypeScript |
| Styling | Tailwind CSS |
| Build tool | Vite |
| Backend | Node.js |
| API framework | Express.js |
| Backend language | TypeScript |
| ORM | Prisma |
| Database | MySQL |
| Authentication | JSON Web Tokens (JWT) |
| Password security | bcrypt |
| API validation | express-validator |
| Testing | Jest + Supertest |

### Architecture Overview

```text
                iMBONi SYSTEM
                      |
          +-----------+-----------+
          |                       |
      FRONTEND                 BACKEND
          |                       |
    React + TypeScript      Node.js + Express
    Tailwind CSS            TypeScript
    Vite                    REST API
          |                       |
          |                 JWT Authentication
          |                 Role-Based Access
          |                       |
          +---------- API --------+
                      |
                   Prisma
                      |
                 MySQL Database
                      |
          +-----------+-----------+
          |           |           |
        Users      Students    Academic Data
          |           |           |
       Roles       Classes     Marks
          |           |           |
       Audit       Attendance   Discipline
```

---

## 3. User Roles and Access Management

The system uses Role-Based Access Control (RBAC) to ensure that users access only the functionalities permitted by their responsibilities.

### 3.1 Administrator

The Administrator manages the overall system and school information.

Main responsibilities:

- Manage system users and staff accounts.
- Register students.
- Manage student information.
- Manage classes and academic structures.
- Configure school rules and regulations.
- Manage system configurations.
- Monitor administrative activities.
- Access system-wide reports.
- Review audit records.

### 3.2 Headmaster

The Headmaster supervises the school's academic and administrative operations.

Main responsibilities:

- Monitor student academic performance.
- Monitor student attendance.
- Review disciplinary incidents.
- Authorize student permissions.
- Manage and supervise disciplinary decisions.
- Monitor school rules and sanctions.
- Review student conduct.
- Generate school reports.
- Access student records.
- Produce official school documents.

### 3.3 Teacher

Teachers are responsible for academic monitoring and classroom activities.

Main responsibilities:

- Access assigned student information.
- Record and manage academic marks.
- Monitor student academic progress.
- Record student attendance.
- View approved student permissions.
- Report disciplinary incidents.
- Monitor classroom performance.

### 3.4 Discipline Staff

Discipline Staff are responsible for monitoring student conduct and enforcing school regulations.

Main responsibilities:

- Record disciplinary incidents.
- Review student conduct.
- Manage disciplinary cases.
- Apply authorized sanctions.
- Monitor student disciplinary history.
- Manage student permissions where authorized.
- Monitor compliance with school regulations.
- Generate discipline-related records.

### 3.5 Accountant

The Accountant role is included in the current MVP direction for financial administration.

Its financial management permissions and workflows should be implemented according to the school's approved requirements.

**Important:** Parent functionality is temporarily excluded from the current MVP scope.

---

## 4. Core System Modules

### 4.1 Dashboard

The dashboard provides users with an overview of information relevant to their assigned responsibilities.

Examples include:

- Total registered students.
- Active and inactive students.
- Class statistics.
- Attendance statistics.
- Academic performance summaries.
- Pending disciplinary incidents.
- Student permission records.
- Recent administrative activities.

Dashboard information should be retrieved from actual backend records rather than hardcoded demonstration values.

### 4.2 Student Management

This module provides centralized student registration and management.

Features:

- Register new students.
- Generate unique student identification numbers.
- Edit student information.
- View student profiles.
- Assign students to classes.
- Manage student status.
- Search and filter student records.
- View student academic and disciplinary history.

Student status:

- Active
- Inactive

Student registration is performed by the Administrator and other authorized school staff.

### 4.3 Class Management

The class management module organizes students according to their educational levels and programs.

The current school structure covers:

- Level 3 (L3)
- Level 4 (L4)
- Level 5 (L5)

Technical and vocational classes are organized according to their respective trades.

General studies classes are organized according to their combinations.

Class assignments should be maintained centrally to ensure accurate student records and reporting.

### 4.4 Academic Performance Management

This module enables the school to monitor student academic progress.

Features:

- Record academic marks.
- Associate marks with students.
- Organize marks by subjects.
- Monitor academic performance.
- Review academic history.
- Generate academic reports.

The primary academic monitoring approach is based on students' marks.

### 4.5 Attendance Management

The attendance module helps the school maintain accurate records of student attendance.

Features:

- Record daily attendance.
- Identify present students.
- Identify absent students.
- Monitor attendance history.
- Review attendance records.
- Generate attendance reports.
- Consider approved permissions when reviewing absences.

Attendance information should be associated with the correct student and relevant attendance date.

### 4.6 Student Discipline Management

This module manages student conduct and disciplinary incidents.

Features:

- Record disciplinary incidents.
- Associate incidents with students.
- Reference applicable school rules.
- Review reported incidents.
- Record disciplinary decisions.
- Apply authorized sanctions.
- Maintain disciplinary history.
- Monitor student conduct marks.

Disciplinary incidents should be recorded before a disciplinary decision is made.

A reported incident should not automatically result in a conduct-mark deduction. Deduction should follow an authorized disciplinary decision.

### 4.7 Rules and Regulations Management

This module allows authorized administrators to establish internal school regulations.

Features:

- Create school rules.
- Edit existing rules.
- Define rule descriptions.
- Configure applicable sanctions.
- Associate disciplinary incidents with rules.
- Maintain consistent disciplinary procedures.

School rules form the foundation of the disciplinary management process.

### 4.8 Sanctions and Punishments Management

This module supports the administration of disciplinary consequences.

Features:

- Associate sanctions with disciplinary decisions.
- Identify the student concerned.
- Record sanction details.
- Record authorization information.
- Maintain sanction dates.
- Record duration where applicable.
- Monitor completed and pending sanctions.

Weekend punishments and weekend detention should be represented only where the actual database schema and implemented workflows support them.

### 4.9 Student Permissions Management

This module manages authorized student absences and departures from school.

Examples:

- Medical leave.
- Home visits.
- Other authorized leave.

Features:

- Record permission requests or authorization records.
- Identify the student.
- Record the reason for permission.
- Specify departure and return dates.
- Identify the authorizing staff member.
- Maintain permission history.
- Allow authorized staff to review permission status.

The Headmaster and authorized Discipline Staff can participate in permission authorization according to their assigned permissions.

Teachers should be able to identify approved permissions before recording or reviewing attendance.

### 4.10 Document Management

The document module provides editable and printable school documents.

Examples include:

- Student permission letters.
- Student clarification documents.
- Disciplinary records.
- Administrative documents.
- Student-related reports.

Documents should present relevant student information, authorization details, dates, and official school information where applicable.

The document interface supports editable templates and printing. Document generation should not be confused with saving official records to the database unless persistence is implemented.

### 4.11 Reports and Analytics

The reporting module provides information that helps school management make informed decisions.

Report categories:

**Academic Reports**
- Student marks.
- Academic performance.
- Subject performance.

**Attendance Reports**
- Daily attendance.
- Absence records.
- Attendance history.

**Discipline Reports**
- Disciplinary incidents.
- Students involved in incidents.
- Applied sanctions.
- Student conduct monitoring.

**Permission Reports**
- Authorized student permissions.
- Permission reasons.
- Permission dates.
- Authorizing staff members and their roles.

**Administrative Reports**
- Student registration.
- Active and inactive students.
- Administrative activities.

Reports should reflect actual database information and provide printable outputs where applicable.

### 4.12 Audit Logs

The audit log module provides accountability and traceability.

It records relevant administrative activities performed by system users.

Examples:

- Student registration.
- Student information updates.
- User management activities.
- Permission-related actions.
- Disciplinary decisions.
- Other tracked administrative operations.

Each applicable record should identify the responsible user and the recorded action.

---

## 5. Authentication and Security

Security is an important part of iMBONi.

The backend uses JWT-based authentication and role-based authorization.

Security features include:

- User authentication.
- Secure password hashing using bcrypt.
- JWT access tokens.
- Role-based access control.
- Protected API endpoints.
- Request validation.
- HTTP security headers through Helmet.
- CORS configuration.
- Audit logging.

### Authentication Workflow

1. A user opens the login page.
2. The user enters their credentials.
3. The frontend sends an authentication request to the backend.
4. The backend validates the credentials.
5. The backend generates an authentication token.
6. The frontend stores the token for authenticated requests.
7. The system displays the appropriate dashboard according to the authenticated user's role.

The frontend currently uses the `imboni_token` storage key for authentication.

---

## 6. Database Management

iMBONi uses MySQL as its relational database and Prisma ORM for database access.

### Main Database Entities

The database design includes entities covering:

- Users
- Roles
- Students
- Classes
- Subjects
- Marks
- Mark Versions
- Incidents
- Incident Versions
- Rules
- Sanctions
- Permission Requests
- Notifications
- Audit Logs
- Attendance

The precise relationships and available fields are defined by the current Prisma schema.

### Database Relationships

Examples:

- A student belongs to a class.
- A student can have multiple academic marks.
- A student can have multiple disciplinary incidents.
- A disciplinary incident can reference a school rule.
- A disciplinary decision can be associated with a sanction.
- Permission records identify the relevant student and authorization information.
- User actions can be recorded in audit logs.

### Database Configuration

Development database configuration:

| Setting | Value |
|---|---|
| Database system | MySQL |
| Database name | imboni-db |
| Host | localhost |
| Port | 3307 |
| ORM | Prisma |

The actual database connection is configured through the backend environment variables.

---

## 7. Project Structure

The project is organized into separate frontend, backend, documentation, and testing areas.

An indicative structure is:

```text
imboni/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── App.tsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
├── tests/
├── .gitignore
└── README.md
```

This is a documentation reference structure. Actual folders and filenames should follow the current repository.

---

## 8. API Architecture

The backend exposes REST API endpoints under:

`http://localhost:4000/api`

The API is responsible for authentication, validation, authorization, database operations, and returning structured responses.

### Main API Modules

| API Prefix | Purpose |
|---|---|
| `/api/auth` | Authentication and user login |
| `/api/users` | User management |
| `/api/students` | Student management |
| `/api/parents` | Legacy parent-related backend functionality |
| `/api/parent-student-links` | Legacy parent-student linking |
| `/api/marks` | Academic marks |
| `/api/incidents` | Disciplinary incidents |
| `/api/permission-requests` | Student permissions |
| `/api/notifications` | Notifications |
| `/api/attendance` | Attendance |
| `/api/audit-logs` | Administrative activity records |

Additional modules, including rules and sanctions, should follow their actual registered backend routes.

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user information |

### API Response Convention

Successful login responses follow this general structure:

```json
{
  "data": {
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "role": "ADMINISTRATOR"
    },
    "token": "JWT_TOKEN"
  },
  "meta": {
    "action": "login"
  }
}
```

Other API modules should maintain consistent response structures and meaningful HTTP status codes.

---

## 9. Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm.
- MySQL Server or XAMPP.
- Git.
- A code editor such as Visual Studio Code.

### Step 1: Clone the Repository

```bash
git clone https://github.com/niyogado/imboni.git

cd imboni
```

### Step 2: Configure the Database

Start MySQL through XAMPP or your preferred MySQL server.

Create the database:

```sql
CREATE DATABASE `imboni-db`;
```

Ensure that MySQL is running on port `3307`, or update the connection configuration to match your installation.

### Step 3: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

Example:

```env
PORT=4000

DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3307/imboni-db"

JWT_SECRET="replace_with_a_secure_secret"
JWT_EXPIRES_IN="7d"

NODE_ENV="development"
```

Replace the database credentials with your actual MySQL configuration.

Never commit `.env` files or production secrets to GitHub.

### Step 4: Generate Prisma Client

```bash
npx prisma validate

npx prisma generate
```

Apply the Prisma schema to the development database when the schema has been reviewed and is ready:

```bash
npx prisma db push
```

For production deployments, use properly reviewed and version-controlled Prisma migrations instead of relying on `db push`.

### Step 5: Start the Backend

```bash
npm run dev
```

The backend should be available at:

`http://localhost:4000`

API base URL:

`http://localhost:4000/api`

### Step 6: Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment configuration:

```env
VITE_API_URL=http://localhost:4000/api
```

### Step 7: Start the Frontend

```bash
npm run dev
```

The frontend should be available at:

`http://localhost:5173`

**Note:** The commands above assume the corresponding npm scripts exist in the project package files. Use the actual scripts defined in each `package.json`.

---

## 10. Frontend and Backend Communication

The frontend communicates with the backend through HTTP requests.

The frontend API base URL is configured using:

```typescript
import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
```

Authenticated requests should include the JWT token.

Example:

```typescript
const token = localStorage.getItem('imboni_token');

const response = await fetch(
  `${import.meta.env.VITE_API_URL}/students`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  }
);
```

The backend must allow the frontend origin through its CORS configuration.

Development frontend origin:

`http://localhost:5173`

---

## 11. User Interface and Design Principles

The iMBONi interface should follow a consistent design system.

Key principles:

- Responsive layouts.
- Clear navigation.
- Role-appropriate dashboards.
- Consistent typography.
- Reusable components.
- Accessible forms and controls.
- Clear validation and error messages.
- Loading indicators.
- Confirmation dialogs for important operations.
- Printable documents and reports.

### Interaction Guidelines

Where appropriate, use modal and overlay interactions for viewing and editing information instead of unnecessary page navigation.

Examples:

- Student profile previews.
- Student details.
- Permission details.
- Disciplinary incident details.
- Confirmation dialogs.
- Document previews.

The system should prioritize functionality and accurate data over decorative interface elements.

---

## 12. Data Integrity and Business Rules

The following principles should guide implementation:

1. Student records must have unique student identification numbers.
2. Students must be assigned to valid classes.
3. Only authorized users can perform restricted administrative actions.
4. Academic marks must be associated with the correct student and subject.
5. Attendance must maintain accurate student and date references.
6. Disciplinary incidents must preserve their history.
7. Reported incidents must not automatically deduct conduct marks.
8. Conduct deductions must follow authorized disciplinary decisions.
9. Student permissions must contain appropriate reasons and dates.
10. Approved permissions must be visible to relevant staff.
11. Disciplinary sanctions must be associated with valid disciplinary records.
12. Important administrative activities should be traceable.

These rules should be enforced through backend validation and database constraints wherever applicable.

---

## 13. Notifications

iMBONi's broader notification direction includes communicating important student-related information to relevant stakeholders.

WhatsApp is the preferred primary notification channel, with SMS considered as an alternative.

Potential notification events include:

- Academic performance updates.
- Student absence notifications.
- Disciplinary updates.
- Permission-related notifications.
- Important school announcements.

Notification delivery requires integration with an appropriate messaging provider and should not be considered operational until that integration is configured and tested.

---

## 14. Testing and Quality Assurance

Testing is important to ensure that the system operates reliably.

The backend uses Jest and Supertest for automated testing.

Recommended testing areas:

### Authentication
- Valid login.
- Invalid login.
- Password verification.
- Token validation.
- Unauthorized access.

### Student Management
- Student registration.
- Student updates.
- Student retrieval.
- Student status changes.
- Class assignments.

### Academic Management
- Mark creation.
- Mark updates.
- Academic record retrieval.

### Attendance
- Attendance recording.
- Attendance retrieval.
- Permission-aware attendance review.

### Discipline
- Incident reporting.
- Incident review.
- Rule association.
- Sanction management.
- Conduct-mark deductions.

### Permissions
- Permission creation.
- Permission authorization.
- Permission history.
- Staff authorization tracking.

### User Interface
- Dashboard rendering.
- Form validation.
- Modal interactions.
- API integration.
- Responsive behavior.

---

## 15. Development Guidelines

To maintain project consistency:

- Keep frontend and backend responsibilities separate.
- Follow the existing folder structure.
- Use TypeScript consistently.
- Use Tailwind CSS for frontend styling.
- Keep database schema changes coordinated.
- Do not introduce duplicate API endpoints.
- Validate incoming requests.
- Enforce role-based authorization on the backend.
- Avoid hardcoded dashboard statistics.
- Do not invent API fields that do not exist in the Prisma schema.
- Test changes before considering modules complete.
- Preserve existing working functionality when modifying files.
- Keep `.env` and sensitive credentials out of version control.

### Backend Development Flow

```text
Database Schema
      |
   Repository
      |
    Service
      |
   Controller
      |
     Route
      |
   Middleware
      |
   API Response
```

### Frontend Development Flow

```text
       Page
        |
    Components
        |
    API Service
        |
    Authentication
        |
    Backend API
        |
    Display Data
```

---

## 16. Current Development Status

iMBONi is being developed as a functional Minimum Viable Product (MVP).

The following table describes the project scope and implementation areas. Inclusion in the table does not imply that every feature is fully completed or production-ready.

| Module | Development focus |
|---|---|
| Authentication | Login, registration, JWT |
| User Management | User accounts and roles |
| Student Management | Registration and profiles |
| Class Management | Academic organization |
| Academic Records | Marks and performance |
| Attendance | Student attendance |
| Discipline | Incidents and conduct |
| Rules | School regulations |
| Sanctions | Disciplinary consequences |
| Permissions | Authorized absences |
| Documents | Editable and printable templates |
| Reports | Academic, attendance, discipline and permissions |
| Audit Logs | Administrative accountability |
| Notifications | WhatsApp integration |
| Financial Management | Accountant workflows |

### Important Implementation Considerations

- Frontend and backend modules must use matching API contracts.
- Prisma schema changes must be reflected in the generated Prisma Client.
- Existing database records must be considered before applying schema changes.
- Reports must use real backend data.
- Document templates must not be mistaken for persisted official records.
- Planned integrations must not be presented as completed integrations.

---

## 17. Future Improvements

Potential improvements beyond the initial MVP include:

- WhatsApp notification automation.
- Advanced academic analytics.
- Improved attendance analytics.
- Automated conduct-mark calculations.
- Advanced disciplinary reporting.
- Financial management for the Accountant.
- Enhanced document generation.
- More comprehensive audit history.
- Production deployment and monitoring.
- Expanded automated testing.

These improvements should be introduced without compromising the stability of the existing system.

---

## 18. Project Repository

**GitHub Repository:**

https://github.com/niyogado/imboni

The repository is the central location for project source code, documentation, development changes, and collaboration.

Developers should coordinate changes to shared resources, particularly the Prisma schema, database migrations, API contracts, and common frontend components.

---

## 19. Project Vision

iMBONi aims to become a reliable digital platform that helps educational institutions manage students more effectively, strengthen discipline, improve academic monitoring, and maintain transparent administrative records.

By connecting academic performance, attendance, student conduct, permissions, and school administration within one system, iMBONi seeks to support better decision-making and a more accountable educational environment.

**iMBONi — Better Student Monitoring. Stronger School Management.**

---

## 20. License

Copyright © 2026 iMBONi Project.

All rights reserved unless otherwise specified by the project owner.

