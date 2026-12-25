# PrepPilot AI — Complete Full-Stack Project

A modular placement-preparation platform built with React, Spring Boot, MySQL and Gemini API.

## Included modules
- JWT registration/login and student profile
- Dashboard and readiness analytics
- DSA problem tracker and attempts
- Aptitude practice and assessment records
- Technical interview question bank
- AI mock-interview session records and feedback workflow
- Resume upload/analyzer workflow (PDF text extraction)
- Company preparation and roadmaps
- Personalized study planner and tasks
- Learning resources
- Community posts and comments data
- Notifications
- Gamification points and badges
- Admin workspace for managing shared content
- Gemini AI assistant endpoint

This is a complete extensible academic project foundation with working authentication, persistent module records, CRUD APIs, dashboard analytics and AI integration. AI evaluation quality depends on your Gemini key. Configure email delivery or cloud storage separately if you add those providers.

## Requirements
- Java 17+
- Maven 3.9+
- Node.js 20+
- MySQL 8+

## 1. Database
Create a database:
```sql
CREATE DATABASE preppilot_ai;
```
Then run `database/schema.sql` in MySQL Workbench.

## 2. Backend configuration
Edit `backend/src/main/resources/application.properties`:
- Set MySQL username/password.
- Set a random JWT secret of at least 32 characters.
- Set Gemini model if required by your current Google AI Studio account.

Set your Gemini key in PowerShell (same terminal used to run backend):
```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Run:
```powershell
cd backend
mvn spring-boot:run
```
API: http://localhost:8080/api/health

## 3. Frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## 4. First use
Register a student account. The first registered account receives STUDENT role.
For admin access, update the role in MySQL:
```sql
UPDATE users SET role='ADMIN' WHERE email='your-email@example.com';
```
Log out and log in again to refresh the JWT role.

## API overview
- `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- `/api/workspace/{module}` — authenticated module records
- `/api/dashboard/summary`
- `/api/ai/chat`
- `/api/resume/analyze` — PDF upload and text extraction

Workspace modules: `dsa`, `aptitude`, `technical`, `interviews`, `companies`, `planner`, `resources`, `community`, `notifications`, `assessments`, `career`, `admin-content`.

## Notes
- User-specific records are isolated by authenticated user ID.
- `admin-content` is restricted to ADMIN role.
- Gemini calls are made from the backend; never put the API key in React.
- For production, add email verification, password reset delivery, rate limiting, audit logs, malware scanning for uploads, object storage, backups, HTTPS, and deployment secrets.
