# Piyush Aquatic frontend

React 19, TypeScript, Vite, Tailwind CSS 4, and React Router storefront and farm management UI.

## Local development

Requirements: Node.js 20+ and a running backend when using API mode.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

`.env.example` selects API mode and `http://localhost:8080/api/v1`. Start the backend separately; see `../backend/README.md`. To work without the backend, set `VITE_USE_MOCKS=true` in `.env.local`. That file is git-ignored.

Run `npm run lint`, `npm test`, and `npm run build` for validation. The active application entrypoint is `index.html` → `src/app/main.tsx` → `src/app/router/index.tsx`.

## Live data and authentication

The public landing page, catalog, product detail, cart, and customer dashboard query the catalog API through the selected fish service. API mode reflects species/listings and sellable stock entered by an administrator; mock mode uses the browser-local sample service. The admin can create species/listings, breeding batches, stock records, staff accounts, and assignments. Staff users can view and update their own assigned work.

Admin and staff sign in at `/management/login` with backend username/password accounts. Bootstrap the first admin using backend environment variables; the server stores BCrypt password hashes and uses role-protected sessions with CSRF protection. In API mode, customer registration, login, session restoration, profile updates, logout, cart enquiry submission, customer enquiry history, and admin customer/enquiry review use the backend. In mock mode, these flows remain browser-local and do not contact the API. Customer credentials are never stored in browser local storage.

The shared theme is persisted under `piyush-public-theme`, follows system preference on first visit, and is available throughout public, auth, customer, staff, and admin screens. The app does not implement email verification or password recovery.

Mock-mode demo accounts:

| Account | Entry point | Email | Password |
|---|---|---|---|
| Individual customer | `/login` | `individual@piyushaquatic.com` | `CustomerDemo123!` |
| Business customer | `/login` | `business@piyushaquatic.com` | `CustomerDemo123!` |
| Administrator demo | `/management/admin/login` | `admin@piyushaquatic.com` | `AdminDemo123!` |
| Farm staff demo | `/management/staff/login` | `staff@piyushaquatic.com` | `StaffDemo123!` |

These public demo credentials are not production authentication.

## Deploy to Vercel

1. Import the repository and set **Root Directory** to `frontend`.
2. Use `npm ci` for install, `npm run build` for build, and `dist` for output. `vercel.json` rewrites client-side URLs such as `/admin` and `/management/login` to the SPA entrypoint.
3. Configure the Vercel build environment:

   ```text
   VITE_API_BASE_URL=https://<your-backend-domain>/api/v1
   VITE_USE_MOCKS=false
   ```

4. Configure backend `FRONTEND_ORIGIN` to the exact Vercel origin. Both domains must use HTTPS; the frontend sends credentialed requests and retrieves a CSRF token before state-changing calls.

See the root README and `../backend/README.md` for the complete TiDB and backend deployment setup.
