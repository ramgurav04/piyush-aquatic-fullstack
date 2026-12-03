# Piyush Aquatic API

Spring Boot 3.4 REST API for catalog, inventory, breeding batches, staff accounts, and work assignments. Admin/staff authentication uses HTTP sessions, CSRF protection, and BCrypt password hashes.

## Local development

Requirements: Java 21 and Maven 3.9+.

```powershell
cd backend
$env:BOOTSTRAP_ADMIN_USERNAME = "farmadmin"
$env:BOOTSTRAP_ADMIN_PASSWORD = "<private 12-72 character password>"
$env:BOOTSTRAP_ADMIN_NAME = "Farm Administrator"
mvn spring-boot:run
```

By default the API binds to `127.0.0.1:8080` and stores data in a file-backed H2 database. The bootstrap admin is inserted only when its username does not already exist. Never commit credentials or put them in frontend variables.

Run backend tests with `mvn test`. Build the deployable JAR with `mvn -DskipTests package`. The public health endpoint is `GET /actuator/health`.

## TiDB Cloud

The `tidb` profile uses MySQL Connector/J and requires an explicit JDBC URL; there is no project-specific host fallback. In TiDB Cloud, create or select the cluster and database, then copy the connection host, port, user, and TLS options from **Connect**. Create the database if needed:

```sql
CREATE DATABASE IF NOT EXISTS piyush_aquatic
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_bin;
```

Set the following environment variables in the backend process or deployment provider. Use the actual JDBC connection URL and username from TiDB Cloud; keep the password in the provider's secret store.

```text
SPRING_PROFILES_ACTIVE=prod,tidb
DATABASE_URL=jdbc:mysql://<cluster-host>:4000/piyush_aquatic?sslMode=VERIFY_IDENTITY
DATABASE_USERNAME=<tidb-user>
DATABASE_PASSWORD=<secret>
BOOTSTRAP_ADMIN_USERNAME=<first-admin-username>
BOOTSTRAP_ADMIN_PASSWORD=<private 12-72 character password>
BOOTSTRAP_ADMIN_NAME=Farm Administrator
```

TiDB Cloud requires TLS. Keep certificate verification enabled (`sslMode=VERIFY_IDENTITY`); Java's normal trusted CA store is used, and no separate `isrgrootx1.pem` file is required. Do not copy credentials into source files, frontend configuration, tickets, or chat. `DATABASE_POOL_MAX` can tune the pool (default `5`); `DATABASE_MAX_LIFETIME`, `DATABASE_KEEPALIVE_TIME`, and `DATABASE_CONNECTION_TIMEOUT` configure HikariCP for Serverless idle timeouts.

On startup, `schema-tidb.sql` creates the API's tables if missing. It is not a migration tool for altering existing tables. The API currently persists species/catalog listings, breeding batches, stock records, staff accounts, and assignments. Customer accounts, orders, water readings, and other farm operations remain demo/local-only and do not yet have API persistence.

## Deployment configuration

The `prod` profile binds to `0.0.0.0`, honors forwarded headers, and defaults session cookies to `Secure` and `SameSite=None` for HTTPS cross-origin deployments. Set `PORT` through the hosting provider. Configure:

```text
FRONTEND_ORIGIN=https://<your-frontend-domain>
SESSION_COOKIE_SECURE=true
SESSION_COOKIE_SAME_SITE=none
```

`FRONTEND_ORIGIN` accepts a comma-separated list of exact frontend origins (scheme and host, no path). CORS allows credentialed requests only from those origins. The frontend fetches a CSRF token from `/api/v1/auth/csrf` before each state-changing request and sends it in `X-XSRF-TOKEN`; cross-origin deployments must retain credentials, allow that header, and use HTTPS so session cookies are sent.

For a container image, run `docker build -t piyush-aquatic-api .` from this directory. The image listens on port `8080`; set the profile, database, bootstrap-admin, CORS, and cookie environment variables in the hosting platform. The included Dockerfile builds the JAR in a Maven/Java 21 stage and runs it as a non-root user.

## Main endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET`, `POST` | `/api/v1/admin/species` | List species; create a species and catalog listing |
| `GET`, `POST` | `/api/v1/admin/breeding-batches` | List and create breeding batches |
| `GET`, `POST` | `/api/v1/admin/stock-records` | List and create stock records |
| `PUT`, `PATCH` | `/api/v1/admin/stock-records/{id}` | Update an existing stock record |
| `POST` | `/api/v1/admin/stock-records/reservations` | Atomically reserve available stock |
| `GET`, `POST` | `/api/v1/admin/staff` | List staff and create staff accounts |
| `GET`, `POST` | `/api/v1/admin/assignments` | View assignments and assign work |
| `GET` | `/api/v1/staff/assignments` | List the signed-in staff member's assignments |
| `PATCH` | `/api/v1/staff/assignments/{id}` | Update an assignment belonging to the signed-in staff member |
| `GET` | `/api/v1/auth/csrf` | Obtain a CSRF token |
| `POST` | `/api/v1/auth/login` | Sign in and create a server session |
| `GET` | `/api/v1/auth/me` | Read the current management session |
| `POST` | `/api/v1/auth/logout` | End the current management session |
| `GET` | `/api/v1/catalog` | Read catalog products with available stock |
| `GET` | `/api/v1/catalog/{id}` | Read one catalog product |
| `GET` | `/actuator/health` | Public deployment health check |

Invalid input returns `400`, missing related records return `404`, and duplicate or relational conflicts return `409`.
