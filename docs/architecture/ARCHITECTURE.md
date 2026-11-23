# API Gateway Architecture & System Design

## 1. System Overview

The API Gateway acts as the single entry point (reverse proxy, policy engine, and control plane) for all downstream client traffic and upstream microservices. It intercepts inbound requests, validates credentials, enforces traffic shaping (rate limiting), manages dynamic load balancing across healthy instances, protects downstream services with circuit breakers, and generates real-time telemetry.

```mermaid
flowchart TD
    Client["Client / Web UI / Mobile App / Partner"] -->|HTTP / HTTPS| Ingress["Ingress Nginx (Port 8080)"]
    Ingress -->|Proxy Pass| Gateway["API Gateway Core (Port 3000)"]

    subgraph "Perimeter & Security Middleware"
        Gateway --> Helmet["Helmet (Security Headers)"]
        Helmet --> CORS["CORS Origin Validation"]
        CORS --> ReqID["Correlation ID (X-Request-Id)"]
        ReqID --> RateLimit["Distributed Rate Limiter (Redis / Memory)"]
        RateLimit --> AuthGuard["Auth Guard (JWT / API Key)"]
    end

    subgraph "Routing & Resilience Layer"
        AuthGuard --> Cache["Response Cache (Redis GET)"]
        Cache --> Router["Dynamic Upstream Router"]
        Router --> Balancer["Round-Robin Load Balancer"]
        Balancer --> Breaker["Circuit Breaker (CLOSED / OPEN / HALF-OPEN)"]
    end

    subgraph "Upstream Microservices"
        Breaker -->|Proxy HTTP| UserSvc["User Service (Port 4001)"]
        Breaker -->|Proxy HTTP| ProductSvc["Product Service (Port 5001)"]
        UserSvc --> Postgres[("PostgreSQL Database")]
        UserSvc --> RabbitMQ[("RabbitMQ Event Broker")]
        ProductSvc --> RabbitMQ
    end

    subgraph "Observability & Control Plane"
        Gateway --> Metrics["Metrics Store (P50/P95/P99, Latency, Status Codes)"]
        Gateway --> PromScrape["Prometheus Metrics (/api/v1/metrics/prometheus)"]
        Gateway --> AdminAPI["Admin API (/api/v1/admin/*)"]
        AdminAPI --> Dashboard["React + TypeScript Developer Control Plane (/dashboard)"]
    end
```

---

## 2. Core Architectural Components

### A. Dynamic Service Discovery & Load Balancing
- **Component**: `src/registry/serviceRegistry.js` & `src/utils/loadBalancer.js`
- **Mechanism**: Maintains a registry of microservice names to active instance endpoints (`{ url, lastHeartbeat, healthy }`).
- **Load Balancing Algorithm**: Stateful round-robin balancing across all healthy instances. Automatically fails over to static configuration targets if no dynamic instances are registered.
- **Heartbeat & Pruning**: Microservices periodically register and pulse heartbeats. Stale instances older than 30s are automatically evicted by a background cleanup loop (`src/registry/cleanup.js`).

### B. Circuit Breaker Fault Isolation
- **Component**: `src/utils/circuitBreaker.js`
- **States**:
  - `CLOSED`: Normal operation. Requests flow unimpeded.
  - `OPEN`: Triggered when failure threshold (default: 3 consecutive failures) is reached. Downstream calls fail-fast immediately with HTTP 503 (`CIRCUIT_OPEN`), sparing failing upstreams from thread/socket exhaustion.
  - `HALF_OPEN`: Entered after `recoveryTimeout` (default: 10,000ms). Dispatches a probe request to verify if upstream recovery has occurred.
- **Management**: State is observable in real-time on the developer dashboard, with manual administrative reset capabilities.

### C. Authentication & Authorization Policies
- **Component**: `src/middleware/authenticate.js`, `src/middleware/authorize.js`, `src/services/apiKeyService.js`
- **JWT Authentication**: Enforces HMAC-SHA256 bearer token validation with expiration checks and role-based access control (RBAC).
- **API Key Guard**: Authenticates partner/service-to-service requests using cryptographically generated keys (`gw_<hex>`) via `X-API-Key` headers.
- **Masking & Sanitization**: Plaintext credentials and JWT secrets are strictly prevented from leaking into loggers or browser payloads.

### D. Distributed Rate Limiting & Graceful Degradation
- **Component**: `src/middleware/rateLimiter.js`
- **Window**: Sliding window policy (100 req / minute by default).
- **Fail-Open Memory Fallback**: Integrates with Redis when online; if Redis becomes temporarily unreachable, automatically degrades to in-memory tracking rather than rejecting legitimate client traffic.

### E. Telemetry & Developer Control Plane
- **Component**: `src/metrics/metricsStore.js`, `src/routes/admin.js`, and `frontend/`
- **Metrics Tracked**: Total requests, success/error volume, status-code distributions (`2xx`, `3xx`, `4xx`, `5xx`), and true percentile latency profiling (`P50`, `P95`, `P99`).
- **Interactive Playground**: Dedicated browser-based client allowing engineers to execute live HTTP requests directly through the gateway pipeline with header inspection, latency benchmarking, and history recall.
