# iMBONi Demo Accounts

## Demo Accounts

The following demo accounts are for development and demonstration purposes only. **Do not use these credentials in production.**

### Administrator
- **Email**: `admin@imboni.school`
- **Password**: `admin123`
- **Role**: `ADMINISTRATOR`
- **Permissions**: Full access to all features, can manage all users, students, classes, and settings
- **Login**: `npm run dev` then navigate to `/login` and use the credentials above

### Headmaster
- **Email**: `headmaster@imboni.school`
- **Password**: `headmaster123`
- **Role**: `HEADMASTER`
- **Permissions**: Elevated access to school management features, can view and manage all classes and students
- **Login**: `npm run dev` then navigate to `/login` and use the credentials above

### Teacher
- **Email**: `teacher@imboni.school`
- **Password**: `teacher123`
- **Role**: `TEACHER`
- **Permissions**: Can manage classes, record attendance, publish marks, view student records for linked students
- **Login**: `npm run dev` then navigate to `/login` and use the credentials above

## Sample Students

The following sample students have been seeded into the database using Prisma migrations. These can be looked up using student codes in the frontend.

| Student Code | First Name | Last Name | Gender | Class | Status |
|-------------|------------|-----------|--------|-------|--------|
| STU-001 | Alice | Johnson | Female | Grade 5 | Active |
| STU-002 | Bob | Smith | Male | Grade 5 | Active |
| STU-003 | Carol | Williams | Female | Grade 8 | Inactive |
| STU-004 | David | Brown | Male | Grade 8 | Active |

## Database Seeding

### Prerequisites
- Ensure the backend is running: `cd backend && npm run dev`
- Ensure the frontend is running: `cd frontend && npm run dev`
- Have a MySQL database configured with the connection string in `.env`

### Running the Seed

1. **Generate Prisma client**:
   ```
   npm run prisma:generate
   ```

2. **Run the seed script**:
   ```
   npx ts-node prisma/seed.ts
   ```
   Or using `ts-node-dev`:
   ```
   npm run dev  (will run the seed on first start if configured)
   ```

3. **The seed is idempotent**: Running it multiple times will not duplicate records because:
   - Role creation uses unique names
   - User creation uses unique emails
   - Student creation uses unique student numbers

### Development vs Production

- **Development**: Run `npm run prisma:seed` or `npx ts-node prisma/seed.ts` to seed demo data
- **Production**: Never run the seed script in production. Ensure the database is properly migrated and populated with production data only.

### Verification Steps

1. **Start the backend**:
   ```
   cd backend && npm run dev
   ```

2. **Start the frontend**:
   ```
   cd frontend && npm run dev
   ```

3. **Test login with demo accounts**:
   - Navigate to `/login`
   - Login as `admin@imboni.school` with password `admin123`
   - Login as `headmaster@imboni.school` with password `headmaster123`
   - Login as `teacher@imboni.school` with password `teacher123`

4. **Verify student records**:
   - Navigate to the Parent Portal
   - Enter student code (e.g., `STU-001`, `STU-002`, `STU-003`, `STU-004`)
   - Verify the correct student records appear

5. **Test student registration**:
   - Use the student lookup feature
   - Enter a new student code to register a new student
   - Verify the student appears in the system

6. **Test student editing**:
   - Look up a student
   - Verify the student details can be viewed
   - Note: Editing requires proper authorization based on role

## Important Notes

- **Password hashing**: All passwords are hashed using bcrypt with 12 salt rounds (same as the registration endpoint)
- **Database relationships**: All demo data respects the Prisma schema relationships (User -> Role, Student -> Class, Student -> User, ParentStudentLink)
- **isActive field**: Students have `isActive` field (true/false). Inactive students (STU-003 Carol Williams) will not appear in active student searches
- **Unique constraints**: Student numbers are unique (STU-001 through STU-004)
- **Environment**: Only run the seed script in development environments. Never in production.

## Commands Summary

```bash
# Backend
cd backend
npm install          # Install dependencies
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate  # Run database migrations
npm run seed          # Or: npx ts-node prisma/seed.ts

# Frontend
cd frontend
npm install          # Install dependencies (if needed)
npm run dev          # Start development server

# Login demo accounts
# - admin@imboni.school / admin123 (Administrator)
# - headmaster@imboni.school / headmaster123 (Headmaster)
# - teacher@imboni.school / teacher123 (Teacher)
```