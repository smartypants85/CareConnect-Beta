# Care Connect — Frontend

This is a small React + Vite + TypeScript scaffold for a health equity app landing page. It includes:

- Header with language selector, Log in / Sign up / Guest actions
- Hero with intro, image, search by specialty/name/condition, location input and "Use my location"
- Client-side mock directory and simple filtering
- Basic i18n (English + Spanish)

Windows PowerShell quick start

1. Install dependencies:

```powershell
cd C:\Users\nrbal\careconnect-frontend\realapp
npm install
```

2. Run dev server:

```powershell
npm run dev
```

Notes

- This is a scaffold with client-side mock data. For production, wire up an API and add authentication.
# realapp
//message to Sahasra:
Quick readiness checklist (pass/fail)
UI: ✅ Signup / Login / Settings / Appointments screens present and wired to local storage.
Secure creds: ✅ Passwords moved to SecureStore (local only).
Local persistence: ✅ Appointments persisted to AsyncStorage.
i18n & theme: ✅ Multi-language support and centralized theme are in place.
Remaining before backend hookup: minor — implement network API client, swap local storage auth for tokens, data migration strategy, and error/edge-handling.
Files that will need small edits when hooking to backend
SignupPage.tsx — replace local save with POST /signup, save token securely.
Welcome.tsx (login) — call POST /login; store token and profile from backend.
Settings.tsx — call GET/PUT /user/me and call backend delete account endpoint; remove local-only behaviors where appropriate.
Appointments.tsx — call GET/POST/PUT/DELETE endpoints (and optionally sync local appointments on first login).
AppRoot.tsx — possibly add global auth state provider or interceptor for 401 handling.
Add new file: src/api/client.ts — a small fetch/axios wrapper with baseUrl, token attachment, JSON parsing and error handling.
Minimal API contract to share with your backend partner
Base URL: https://api.example.com (replace with real)
Auth: Bearer token in Authorization header. Backend must return access token (and optionally refresh token) on login/signup.
Endpoints (examples)

POST /api/signup

Request
{
"username": "alice",
"password": "hunter2",
"language": "en"
}
Response 201
{
"user": { "id": "u_123", "username": "alice", "language": "en" },
"token": "eyJ...access"
}
POST /api/login

Request
{ "username": "alice", "password": "hunter2" }
Response 200
{ "user": { "id":"u_123","username":"alice","language":"en" }, "token":"eyJ...access" }
GET /api/user/me

Headers: Authorization: Bearer <token>
Response 200
{ "id":"u_123","username":"alice","language":"en", "healthData":"..." }
PUT /api/user/me

Request: { "username": "...", "language": "...", "healthData": "..." }
Response: updated user object
POST /api/appointments

Request:
{ "provider": "Dr. Kim", "date": "2025-11-05", "time": "10:00 AM" }
Response 201:
{ "id":"a_456", "provider":"Dr. Kim", "date":"2025-11-05", "time":"10:00 AM", "createdAt":"..." }
GET /api/appointments

Response:
[ { "id":"a_456", "provider":"Dr. Kim", "date":"2025-11-05", "time":"10:00 AM" }, ... ]
PUT /api/appointments/:id

Request: full appointment object
Response: updated appointment
DELETE /api/appointments/:id

Response: 204 No Content
Token & secure storage guidance
On successful login/signup:
Store the returned access token (and refresh token if applicable). Store tokens in AsyncStorage for convenience OR store refresh token in SecureStore and access in memory for runtime. (For competition, storing token in AsyncStorage is OK; sensitive refresh tokens should go into SecureStore.)
Replace local SecureStore password usage:
Once backend is live, stop storing user password locally. Use backend tokens. (Current local-password storage is for offline/demo; plan to remove it in production.)
Append headers in API client:
Authorization: Bearer <token>
Existing local data migration plan (appointments & profile)
On first successful login after backend is enabled:
If there are local appointments, prompt user to upload/sync them:
Strategy A (simple): POST each local appointment to /api/appointments and then clear local copy after confirmation.
Strategy B (safe): mark local items as 'pending' and upload in background; on success mark them synced.
For profile: if local user.language exists, send to backend on account creation/update.
Error handling & UX expectations your backend should support
Return clear 4xx errors with JSON: { code: "INVALID_CREDENTIALS", message: "Invalid username/password" }.
401 responses should be handled by front-end: clear token and navigate to Welcome.
Rate-limiting and validation errors should be reported with user-friendly messages.
Docs & handoff package to give partner (recommend you send these)
README snippet with:
Local storage keys currently used:
"user" -> { username, language, healthData? } (AsyncStorage)
"userPassword" -> stored in SecureStore (temporary until backend is used)
"userToken" -> access token (AsyncStorage)
"appointments" -> array of appointment objects (AsyncStorage)
Note: If backend is enabled, password storage should be removed and tokens used.
Desired endpoints (copy-paste the contract above).
Test user credentials (optional) for their local development.
Expected response shapes and error formats.
Suggest environment variable: EXPO_PUBLIC_API_BASE_URL or API_BASE_URL
Suggested front-end tasks I can do immediately (I can implement any of these)
Add a small API client: src/api/client.ts with axios/fetch, baseURL from env, and token injector + error handling.
Replace local Signup/Login code to call backend and save backend token.
Add a migration function to upload local appointments on first backend sync.
Add a toggle in Settings to switch between offline mode and online mode (useful for development).
Add unit tests for the API client + appointment sync.
Quick sample curl examples you can send to partner
Signup
curl -X POST https://api.example.com/api/signup -H "Content-Type: application/json" -d '{"username":"alice","password":"pass","language":"en"}'
Login
curl -X POST https://api.example.com/api/login -H "Content-Type: application/json" -d '{"username":"alice","password":"pass"}'
List appointments (using a token)
curl -H "Authorization: Bearer <token>" https://api.example.com/api/appointments
Final recommendation
Yes, you can safely send this to your backend partner — include the API contract above plus the README storage notes so they understand the initial local-state setup.
Ask them to provide a dev base URL and an auth token shape; I can then:
scaffold src/api/client.ts,
swap local login/signup calls to API calls,
implement an initial sync function for appointments,
and run quick type checks and run the dev server to smoke-test.
