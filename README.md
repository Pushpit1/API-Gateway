# ⚡ Enterprise API Gateway & Developer Control Plane

A production-grade, highly resilient API Gateway and developer control plane engineered with **Node.js, Express, TypeScript, React 18, Tailwind CSS, Redis, RabbitMQ, PostgreSQL, and Docker**.

Designed as a modern infrastructure perimeter, this gateway enforces perimeter security (JWT and API keys), dynamic service discovery, round-robin load balancing, fault isolation (circuit breakers), sliding-window rate limiting, end-to-end request correlation, distributed tracing, and an interactive developer control plane with a live API Playground.

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-22c55e?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?logo=docker&logoColor=white)](https://docker.com)
[![Tests](https://img.shields.io/badge/Tests-36%20Passing-emerald)](tests/)
[![License](https://img.shields.io/badge/License-MIT-slate)](LICENSE)

---

## 📸 System Architecture & Control Plane

```mermaid
flowchart TD
    Client["Client / Web App / Partner Service"] -->|HTTP / HTTPS| Ingress["Nginx Reverse Proxy (:8080)"]
    Ingress -->|Forward| Gateway["API Gateway Engine (:3000)"]

    subgraph "Perimeter Security & Traffic Shaping"
        Gateway --> Helmet["Helmet (Security Headers)"]
        Helmet --> CORS["CORS Origin Validation"]
        CORS --> ReqID["Correlation ID (X-Request-Id)"]
        ReqID --> RateLimit["Distributed Rate Limiter (Redis / Memory)"]
        RateLimit --> AuthGuard["Auth Guard (JWT Bearer / API Key)"]
    end

    subgraph "Resilience & Dynamic Routing"
        AuthGuard --> Cache["Response Cache (Redis GET)"]
        Cache --> Router["Dynamic Service Router"]
        Router --> Balancer["Round-Robin Load Balancer"]
        Balancer --> Breaker["Circuit Breaker (CLOSED / OPEN / HALF_OPEN)"]
    end

    subgraph "Upstream Microservices"
        Breaker -->|Proxy HTTP| UserSvc["User Service (:4001)"]
        Breaker -->|Proxy HTTP| ProductSvc["Product Service (:5001)"]
        UserSvc --> Postgres[("PostgreSQL Database")]
        UserSvc --> RabbitMQ[("RabbitMQ Event Broker")]
        ProductSvc --> RabbitMQ
    end

    subgraph "Observability & Control Plane"
        Gateway --> Metrics["Metrics Store (P50/P95/P99, Latencies, Status Codes)"]
        Gateway --> PromEndpoint["Prometheus Metrics (/api/v1/metrics/prometheus)"]
        Gateway --> AdminAPI["Admin Telemetry APIs (/api/v1/admin/*)"]
        AdminAPI --> Dashboard["Developer Control Plane (/dashboard)"]
    end
```

---

## 🌟 Key Capabilities

### 1. Reverse Proxy & Dynamic Routing
- **Dynamic Load Balancing**: Stateful round-robin routing across dynamically registered upstream instances (`src/utils/loadBalancer.js`).
- **Heartbeat & Health Pruning**: Upstream microservices register their endpoints via `/api/registry`. Inactive instances older than 30s are pruned automatically without restarting the gateway.
- **Failover Targets**: Automatically falls back to static configuration targets if no dynamic instances are found.

### 2. Upstream Resilience & Circuit Breakers
- **Circuit Breaker Fault Isolation**: Each microservice is guarded by a 3-state circuit breaker (`CLOSED`, `OPEN`, `HALF_OPEN`).
- **Fail-Fast Defense**: Prevents socket pileups and downstream timeouts when an upstream fails. Downstream calls fail-fast with HTTP 503 (`CIRCUIT_OPEN`).
- **Automatic & Manual Recovery**: Automatically transitions to `HALF_OPEN` after 10s to test upstream health; can also be manually reset from the dashboard.

### 3. Authentication & Perimeter Security
- **Dual Authentication Modes**:
  - **JWT Bearer Authentication**: Role-based access control (Admin vs User) with HMAC-SHA256 signature verification.
  - **API Key Guard**: Partner/B2B integration endpoints protected by cryptographically generated keys (`gw_<hex>`) via `X-API-Key`.
- **Zero Credential Exposure**: `JWT_SECRET` and authorization headers are never logged. Control plane API masks all credentials (e.g. `gw_38f...a12`).
- **Distributed Rate Limiting**: 100 requests / minute sliding window using Redis, with seamless memory fallback if Redis is offline.
- **Header Hardening**: Enforces Helmet security headers, CORS origin restrictions, and end-to-end `X-Request-Id` correlation tracking.

### 4. Interactive Developer Control Plane (`/dashboard`)
A dark-first UI built with **React 18, TypeScript, Tailwind CSS, and Lucide Icons**:
- **Overview Dashboard**: Real-time KPI cards, live SVG throughput charts, HTTP status distribution (`2xx`, `3xx`, `4xx`, `5xx`), and upstream statuses.
- **Service Management**: Inspect live instances, monitor circuit breaker states, trigger manual resets, and register new upstream instances dynamically.
- **Route Management**: Filterable route catalog displaying method badges, target services, authentication requirements, and runtime latency.
- **Telemetry & Analytics**: Percentile latency distributions (`P50`, `P95`, `P99`), error trends, and automated slowest-requests watchlist.
- **Request Log Stream**: Real-time log inspector with method/status filters and slide-out modal for inspecting request correlation IDs.
- **API Playground (Signature Feature)**: Interactive testing client with header/param editors, formatted JSON body editing, status badges, response headers inspection, and 1-click clipboard copying.
- **Security & Key Management**: Generate new API credentials with one-time copy modals and toggle active/revoked states dynamically.
- **Settings & Topology**: View active runtime configurations, timeouts, circuit thresholds, and system architecture flows.

---

## 🗂️ Project Structure

```
API-Gateway/
├── frontend/                     # Modern React + TypeScript + Vite Dashboard
│   ├── src/
│   │   ├── components/layout/   # Navigation Shell & Topbar
│   │   ├── pages/               # 8 Production Dashboard Pages
│   │   │   ├── Overview.tsx     # System KPI metrics & Traffic charts
│   │   │   ├── Services.tsx     # Upstream registry & Circuit breaker controls
│   │   │   ├── Routes.tsx       # Route contracts & Playground quick-launch
│   │   │   ├── Analytics.tsx    # P50/P95/P99 latency & Error profiling
│   │   │   ├── Logs.tsx         # Live proxy request stream & correlation viewer
│   │   │   ├── Playground.tsx   # Interactive testing interface
│   │   │   ├── Security.tsx     # API Key generation & policy inspection
│   │   │   └── Settings.tsx     # Runtime parameters & architecture diagram
│   │   ├── services/api.ts      # Gateway client
│   │   └── types/api.ts         # TypeScript schema definitions
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── src/                          # Gateway Backend Core
│   ├── app.js                   # Express application assembly & SPA static server
│   ├── server.js                # Server bootstrap & graceful shutdown handler
│   ├── cache/                   # Redis client & cache middleware
│   ├── config/                  # Configuration, CORS, services, & environment validation
│   ├── controllers/             # Products, metrics, info, & Prometheus controllers
│   ├── docs/                    # OpenAPI Swagger specifications
│   ├── messaging/               # RabbitMQ connection manager
│   ├── metrics/                 # Telemetry metrics store & percentile calculators
│   ├── middleware/              # Auth, API keys, rate limiter, requestId, & error handler
│   ├── proxy/                   # Reverse proxy middleware & body forwarder
│   ├── registry/                # Dynamic service discovery & heartbeat cleanup
│   ├── routes/                  # API v1, Admin control plane, & Registry routes
│   └── utils/                   # Circuit Breaker, Load Balancer, & Async handler
│
├── tests/                       # Automated Test Suite (Native node:test)
│   ├── unit/                    # Circuit breaker, Load balancer, Registry, & Key tests
│   └── integration/             # End-to-end Gateway HTTP tests
│
├── services/                    # Microservices
│   ├── user-service/            # Auth & User management service (Port 4001)
│   └── product-service/         # Product catalog service (Port 5001)
│
├── docs/                        # Technical Documentation
│   ├── architecture/            # Architectural design & data flow
│   ├── api/                     # Complete API endpoint reference
│   ├── deployment/              # Local, Docker, & Cloud deployment guides
│   └── security/                # Threat model & security hardening policies
│
├── k8s/                         # Kubernetes Deployment Manifests
├── nginx/                       # Nginx Ingress Reverse Proxy configuration
├── docker-compose.yml           # Full-stack multi-container composition
├── Dockerfile                   # Multi-stage production container build
├── .env.example                 # Sanitized environment configuration template
└── package.json                 # Project scripts & dependencies
```

---

## 🚀 Quickstart Guide

### Option 1: Standalone Gateway (Zero External Dependencies)

Run the gateway locally without needing Docker, Redis, or PostgreSQL:

```bash
# 1. Install dependencies
npm install

# 2. Build the frontend control plane
npm run build:frontend

# 3. Start the gateway
npm start
```

- **Developer Dashboard**: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
- **Interactive Swagger Docs**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **Health Probe**: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)

---

### Option 2: Full Docker Compose Architecture

Launch the entire containerized microservices stack:

```bash
docker-compose up --build -d
```

| Service | Endpoint | Function |
| :--- | :--- | :--- |
| **Nginx Ingress** | `http://localhost:8080` | Reverse proxy entry point |
| **API Gateway & Dashboard** | `http://localhost:3000` | Gateway engine & Control Plane |
| **Swagger UI** | `http://localhost:3000/docs` | OpenAPI documentation |
| **User Service** | `http://localhost:4001` | Auth & User directory |
| **Product Service** | `http://localhost:5001` | Product catalog |
| **PostgreSQL** | `localhost:5432` | Relational database (`postgres/postgres`) |
| **RabbitMQ Management** | `http://localhost:15672` | Event broker management (`guest/guest`) |
| **Jaeger Tracing** | `http://localhost:16686` | Distributed trace viewer |
| **Prometheus Scrape** | `http://localhost:3000/api/v1/metrics/prometheus` | Metrics endpoint |

---

## 🧪 Automated Testing

The repository features automated unit and integration tests powered by Node's native test runner (`node:test`):

```bash
npm test
```

### Verified Test Coverage:
- **Circuit Breaker**: `CLOSED` → failure threshold → `OPEN` → recovery timeout → `HALF_OPEN` → reset.
- **Load Balancer**: Round-robin distribution, dynamic registry prioritization, and fallback targets.
- **Service Registry**: SSRF URL validation, deduplication, heartbeat pulses, and stale instance eviction.
- **API Key Service**: Credential validation, key masking (`gw_38f...a12`), and activation toggles.
- **Integration API Suite**: Route dispatching, JWT authorization, API key protection, playground execution, metrics calculations, and 404 handlers.

**Result**: **36 tests passing** with 0 failures.

---

## 🛡️ Security & Reliability Policies

1. **Defensive Caching**: If Redis disconnects, the gateway falls back gracefully without dropping traffic.
2. **SSRF Hardening**: Service registration strictly validates URL schemes (`http:` and `https:`).
3. **No Leaked Credentials**: Secret keys and authorization tokens are strictly omitted from logs.
4. **Resilient Timeouts**: Requests to upstream microservices time out after 5,000ms (configurable), preventing hanging client sockets.
5. **Non-Root Docker Runtime**: Multi-stage container executes under the unprivileged `node` user.

---

## 📄 License & Credits

Built by Pushpit. Licensed under the [MIT License](LICENSE).
