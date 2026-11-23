# API Gateway Endpoint Reference

All endpoints (except root health and docs) are rooted under `/api/v1` or `/api/registry`.

---

## 1. Gateway & Public Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | None | Gateway status JSON (or dashboard SPA if accessed from browser) |
| `GET` | `/docs` | None | Interactive Swagger OpenAPI documentation |
| `GET` | `/dashboard` | None | Developer Control Plane single-page application |
| `GET` | `/api/v1/health` | None | Gateway liveness probe returning uptime & timestamp |
| `GET` | `/api/v1/metrics` | None | Real-time JSON operational metrics summary |
| `GET` | `/api/v1/metrics/prometheus` | None | Standard Prometheus scrape target |

---

## 2. Microservice Proxy Routes

### Authentication (`User Service`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | None | Register user account `{ name, email, password }` |
| `POST` | `/api/v1/auth/login` | None | Authenticate credentials and receive Bearer JWT |

### User Management (`User Service`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/users` | `Bearer <JWT>` (Admin) | Retrieve user directory (cached in Redis 60s) |
| `GET` | `/api/v1/partner/users` | `X-API-Key` | Partner integration endpoint for user directory |

### Product Catalog (`Product Service`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/products` | `Bearer <JWT>` | Retrieve product catalog (cached in Redis 60s) |
| `GET` | `/api/v1/products/:id` | `Bearer <JWT>` | Retrieve specific product details |
| `POST` | `/api/v1/products` | `Bearer <JWT>` | Create a new product entry |

### Diagnostics & Internal
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/internal` | `X-API-Key` | Internal gateway connectivity & client probe |

---

## 3. Dynamic Service Registry

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/registry` | List all registered services, instance endpoints, and health status |
| `POST` | `/api/registry/register` | Register a new upstream instance `{ service, url }` |
| `DELETE` | `/api/registry/deregister` | Remove an upstream instance `{ service, url }` |
| `POST` | `/api/registry/heartbeat` | Send keepalive heartbeat `{ service, url }` |

---

## 4. Control Plane & Admin APIs

These endpoints power the Developer Dashboard:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/overview` | Gateway health KPI metrics, volume time-series, circuit breakers |
| `GET` | `/api/v1/admin/services` | Service registry instances with circuit breaker states |
| `POST` | `/api/v1/admin/services/register` | Register an instance via the control plane |
| `DELETE` | `/api/v1/admin/services/deregister` | Deregister an instance |
| `POST` | `/api/v1/admin/services/:name/reset-breaker` | Manually reset an OPEN circuit breaker |
| `GET` | `/api/v1/admin/routes` | Active route contracts with runtime request counts and latencies |
| `GET` | `/api/v1/admin/analytics` | Telemetry percentiles (P50, P95, P99) and status distribution |
| `GET` | `/api/v1/admin/logs` | Real-time proxy audit log stream (filterable by method, status, query) |
| `GET` | `/api/v1/admin/keys` | List partner API keys (masked for credential protection) |
| `POST` | `/api/v1/admin/keys` | Create a new API credential `{ name }` |
| `PATCH` | `/api/v1/admin/keys/:prefix/toggle` | Toggle key active / revoked state |
| `POST` | `/api/v1/admin/playground` | Dispatch an interactive test request through the gateway |
| `GET` | `/api/v1/admin/settings` | Operational environment parameters, timeouts, and thresholds |
