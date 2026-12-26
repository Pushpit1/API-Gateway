# API Gateway

A permitted adaptation of a Node.js microservices gateway, with a new interactive, isolated request-routing website. The original copyright notice is retained in [LICENSE](LICENSE). Imported backend implementation is not claimed as newly authored.

## Public website

Live demo: https://console-bkw4q4f94-pushpits-projects-cb6e0128.vercel.app/

The web console models a gateway using fictional services and fixtures, including route selection, role checks, rate limits, a product cache, a circuit breaker and message retry/dead-letter behavior. It does not send real requests, accept tokens, or host the original microservices. Metrics represent the current simulated session only.

## Private local stack

The imported gateway, User and Product services, Redis, RabbitMQ, PostgreSQL, Flyway, Nginx and monitoring configuration are included for local experimentation. Copy `.env.example` to `.env`, set a strong local JWT secret, and review service configuration before starting Docker Compose. Local ports are bound to loopback. Do not expose this stack publicly. Kubernetes manifests use local image placeholders; build and configure separately.

The local gateway now gets partner keys from environment configuration; decoded token data is not logged by its auth middleware, and authenticated response caching is disabled pending isolation and invalidation tests. Original distributed infrastructure has not been integration-tested in this adaptation.

## Validation

```sh
cd console
npm test
npm run build
```

Deploy only the `console/` directory on Vercel; never publish the repository root or private credentials. The original large Docker image archive, screenshot and local environment override were excluded.


## Multi-page public workspace

Public routes: `/`, `/requests/`, `/events/`, `/analytics/`, `/architecture/`. The request session is retained in session storage for this tab; analytics and JSON trace export are based on fictional requests.
