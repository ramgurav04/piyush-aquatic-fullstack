# IT Support for Self-Help Groups and Micro-Entrepreneurs

**Piyush Aquatic — Smart Ornamental Fish Farm Management & Wholesale E-Commerce System**

A full-stack digital platform for managing ornamental fish farming operations — including inventory, breeding, tanks, water quality, feeding, wholesale customers, and orders.

**Live Demo:** https://piyush-aquatic-smart-farm-managemen.vercel.app/

---

## Overview

Piyush Aquatic is a micro-entrepreneurial ornamental fish farming organization based in Dabhil, Taluka Khed, District Ratnagiri, Maharashtra. The organization manages approximately **200 glass and fiberglass tanks** and works with species such as **Discus, Angelfish, Arowana, Guppy, Ram Cichlid, and Plecostomus**.

This project is the Semester 6 implementation of **"IT Support for Self-Help Groups and Micro-Entrepreneurs"** — providing a complete digital platform to manage:

- Fish inventory
- Breeding pairs and breeding records
- Young fish / fry rearing
- Tank information
- Water quality parameters
- Feeding and health records
- Maintenance activities
- Wholesale customers and orders
- Reports and analytics

The project uses **Java Spring Boot**, **React**, and SQL persistence (local H2 or TiDB/MySQL-compatible). The API persists catalog species, breeding batches, stock records, staff accounts, work assignments, customer accounts, and customer enquiries. Admin and staff access uses server sessions, CSRF protection, role-based authorization, and BCrypt password hashes. Customer passwords are also BCrypt-hashed and customer credentials are not kept in browser storage. Email verification, password recovery, payment processing, and card collection are not implemented. Deployment requires HTTPS and secure cross-origin cookie settings.

---

## Live Demo

🔗 https://piyush-aquatic-smart-farm-managemen.vercel.app/

---

## Features

### 🐟 Fish Inventory Management
- Species management
- Available quantity
- Male / female count
- Age and size
- Price
- Batch / lot tracking
- QR code generation for tanks or batches

### 🧬 Breeding Management
- Breeding pairs
- Breeding dates
- Spawning observations
- Egg / fry information
- Rearing records
- Genetic lineage tracking
- Breeding success analytics

### 🏊 Tank Management
- Tank number and capacity
- Fish assigned to tank
- Tank status
- Maintenance schedule
- Maintenance history

### 💧 Water Quality & Health
- Temperature
- pH
- Ammonia
- Nitrite
- Nitrate
- Dissolved oxygen
- Health observations
- Treatment logs
- Automated alerts for out-of-range values

### 🍽️ Feeding & Maintenance
- Feeding schedules
- Feeding records
- Tank cleaning logs
- Filter maintenance
- Hygiene activities

### 🛒 Wholesale E-Commerce
- Fish catalogue
- Product / fish details
- Wholesale pricing
- Minimum order quantity (MOQ)
- Customer registration
- Cart and order management
- Order status tracking
- Invoice / order records
- Tiered pricing
- Credit management for B2B customers

### 👥 Customer Management
- Wholesale customer profiles
- Contact information
- Previous orders
- Purchase history
- Customer segmentation
- Interaction logs

### 📊 Admin Dashboard & Reports
- Fish inventory overview
- Orders overview
- Customers overview
- Breeding records
- Sales reports
- Stock reports
- Water quality trends
- Exportable reports — CSV / PDF
- Audit logs

---

## Architecture & Authentication Flow

The front-end architecture uses **React Context API** for global state management (`AuthContext`) to maintain user identity across page transitions.

---

## Build and deployment

### Local development

Use Java 21, Maven 3.9+, and Node.js 20+:

```powershell
cd backend
$env:BOOTSTRAP_ADMIN_USERNAME = "farmadmin"
$env:BOOTSTRAP_ADMIN_PASSWORD = "<private 12-72 character password>"
mvn spring-boot:run
```

In another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

The frontend reads `VITE_API_BASE_URL` and `VITE_USE_MOCKS` from `frontend/.env.local`. Set the API URL to `http://localhost:8080/api/v1` and mocks to `false` to use the local backend. The backend defaults to H2; no database secret is required for local development.

### TiDB Cloud backend

1. In TiDB Cloud, create the `piyush_aquatic` database (or select it) and copy the cluster JDBC connection details from **Connect**:

   ```sql
   CREATE DATABASE IF NOT EXISTS piyush_aquatic
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_bin;
   ```

2. Deploy the backend using the `backend/Dockerfile` (build context and Dockerfile directory: `backend`). Set `SPRING_PROFILES_ACTIVE=prod,tidb`, `DATABASE_URL=jdbc:mysql://<cluster-host>:4000/piyush_aquatic?sslMode=VERIFY_IDENTITY`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD`. Keep the TiDB password only in the hosting provider's secret store. The app creates its API tables on startup; it does not migrate an existing incompatible schema.
3. Configure `BOOTSTRAP_ADMIN_USERNAME`, `BOOTSTRAP_ADMIN_PASSWORD`, and optionally `BOOTSTRAP_ADMIN_NAME` as backend environment variables. Bootstrap only creates the first admin when that username does not already exist. Set `FRONTEND_ORIGIN` to the exact deployed frontend origin; comma-separated origins are supported.
4. Set `SESSION_COOKIE_SECURE=true` and `SESSION_COOKIE_SAME_SITE=none` for HTTPS. The backend exposes `GET /actuator/health` for the host's health check and listens on the platform-provided `PORT`.

The API uses credentialed cross-origin sessions and explicitly retrieves CSRF tokens from `/api/v1/auth/csrf` before state-changing calls. Deploy both services with HTTPS, set the exact CORS origin, and keep the frontend configured with the HTTPS API URL.

### Vercel frontend

Create a Vercel project with **Root Directory** `frontend`, **Build Command** `npm run build`, and **Output Directory** `dist`. The included `frontend/vercel.json` sends client-side routes to `index.html`. Set these build environment variables:

```text
VITE_API_BASE_URL=https://<your-backend-domain>/api/v1
VITE_USE_MOCKS=false
```

After deployment, set the backend's `FRONTEND_ORIGIN` to the deployed Vercel origin (for example `https://your-project.vercel.app`). Redeploy the frontend after changing its `VITE_*` variables.

#### Redeploy checklist

- For backend code changes, redeploy the backend service from the `backend` Docker build context and wait for `GET /actuator/health` to report healthy.
- For frontend code changes, redeploy the Vercel project with root directory `frontend`. `VITE_API_BASE_URL` and `VITE_USE_MOCKS` are build-time values, so save changes in the Vercel project's environment-variable settings and create a fresh deployment for them to take effect.
- If the frontend's public origin changes, update the backend's `FRONTEND_ORIGIN` setting and redeploy the backend. Keep the frontend API URL pointed at the HTTPS backend URL.
- When the provider is connected to the source repository, deploy the intended branch using its normal deployment flow; otherwise start the deployment from that provider's project dashboard. Never put database credentials or bootstrap passwords in frontend variables.

### Customer data and TiDB rollout

The H2 and TiDB startup schemas add three additive tables: `customer_accounts`, `customer_orders`, and `customer_order_items`. They do not alter or remove existing deployed tables or rows. For existing TiDB databases, review `backend/src/main/resources/schema-tidb.sql` and execute a DBA-approved, non-destructive rollout of these `CREATE TABLE IF NOT EXISTS` statements before enabling customer API traffic. Existing catalog and fish data remain unchanged; there is no automatic migration or backfill for demo browser accounts or orders.

After the tables exist, redeploy the backend and redeploy Vercel with `VITE_USE_MOCKS=false`. Keep `VITE_USE_MOCKS=true` for demos/tests. Customer signup/login/profile/enquiry endpoints require HTTPS session cookies and the configured CSRF origin/header. Do not copy existing demo accounts or credentials into TiDB automatically.

### Theme behavior

The app uses one persisted theme selection (`piyush-public-theme`) across public, authentication, customer, staff, and admin areas. It uses the system preference on first visit and exposes an accessible theme toggle in each app area.

### Verification

```powershell
cd backend
mvn test
cd ..\frontend
npm run lint
npm test
npm run build
```

The backend persists catalog species/listings, breeding batches, stock records, staff accounts, assignments, customer accounts, and customer enquiries. Customer enquiry submission and history are protected by the signed-in CUSTOMER role; administrators can review enquiries and update allowed statuses. Water readings, some operational modules, email verification, password recovery, and payment processing remain unsupported or demo-only.

