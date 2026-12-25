# Admin-only security integration (Spring Boot + Spring Security)

IMPORTANT: This folder is an integration guide, not a drop-in replacement for your existing `SecurityConfig`, `User` entity, or JWT filter. Your project already has custom authentication code; merge the rules below into it rather than overwriting it.

## Security rule required

Add this matcher BEFORE the general authenticated/permit rules in your existing `SecurityFilterChain`:

```java
.requestMatchers("/api/admin/**").hasRole("ADMIN")
```

Spring's `hasRole("ADMIN")` expects the authenticated principal to have authority `ROLE_ADMIN`. Verify that your JWT authentication code loads authorities from the database and does not accept a role supplied by the browser or token request body.

## Configure the one permitted administrator

Set a server-side environment variable on the backend host:

Windows PowerShell (current terminal only):
```powershell
$env:PREPPILOT_ADMIN_EMAIL="your-login-email@example.com"
```

For a persistent Windows user variable:
```powershell
[Environment]::SetEnvironmentVariable("PREPPILOT_ADMIN_EMAIL","your-login-email@example.com","User")
```
Restart terminals/IDE after setting a persistent variable.

At application startup, your backend should:
1. Read `PREPPILOT_ADMIN_EMAIL`.
2. Find that exact existing account by normalized email.
3. Grant `ROLE_ADMIN` only to that account.
4. Ensure every other account has no `ROLE_ADMIN` authority.
5. Never expose an API that lets users change their own role.
6. Fail startup (or emit a clear fatal configuration error) if the configured account does not exist; do not silently grant admin to the first registered user.

Because the exact User/Role entity structure in your existing project has not been supplied here, implement this using your existing repositories and role model. Do not copy a guessed entity class into the project.

## Recommended endpoint contracts

- `GET /api/auth/me` -> `{ "email": "...", "role": "ADMIN" }` for the signed-in user.
- `GET /api/admin/dashboard` -> `{ "totalStudents": 0, "activeStudents": 0, "totalDsaSolved": 0, "mockTestsAttempted": 0, "interviewsCompleted": 0, "companyCount": 0 }`
- `GET /api/admin/students` -> array of `{ "id": 1, "name": "...", "email": "...", "active": true, "role": "STUDENT" }`

Every `/api/admin/**` endpoint must be protected server-side with `hasRole("ADMIN")`, including future create/update/delete endpoints. Add method security as a second layer if your project uses it.

## Database / operational safety

- Do not store the administrator password in source code or SQL.
- Do not hardcode the admin email in frontend code.
- Use your existing password hashing and login flow.
- Disable public role assignment and public admin registration.
- Keep an audit record for admin changes.
- Back up MySQL before applying role/schema changes.
- Test with two accounts: configured admin gets access; an ordinary student receives HTTP 403.
