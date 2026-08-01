# 🚀 Production-Inspired API Gateway

A production-inspired microservices platform demonstrating modern backend engineering practices using an API Gateway, event-driven architecture, distributed tracing, centralized logging, caching, and containerized deployment.

![Node.js](https://img.shields.io/badge/Node.js-20-green)
![Express](https://img.shields.io/badge/Express-5-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-Message_Broker-orange)
![Redis](https://img.shields.io/badge/Redis-Cache-red)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue)
![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-Tracing-purple)

---
# 📸 Screenshots

## System Architecture

![Architecture](screenshots/architecture.png)

---

## API Documentation

![Swagger](screenshots/01-swagger.png)

---

## RabbitMQ

![RabbitMQ](screenshots/rabbitmq-dashboard.png)

---

## Distributed Tracing

![Jaeger](screenshots/jaeger-trace.png)

---

## Monitoring Dashboard

![Grafana](screenshots/grafana-dashboard.png)


## ✨ Highlights

- API Gateway architecture with centralized routing
- Independent User and Product microservices
- PostgreSQL with Flyway database migrations
- Event-driven communication using RabbitMQ
- Retry Queue and Dead Letter Queue (DLQ)
- Redis caching
- JWT Authentication and Role-Based Authorization
- OpenTelemetry + Jaeger distributed tracing
- Prometheus metrics with Grafana dashboards
- Loki + Promtail centralized logging
- Fully containerized using Docker Compose

---

## 📖 Overview

This project explores how production-style backend systems are designed using independently deployable microservices behind a centralized API Gateway.

Rather than focusing only on CRUD functionality, the implementation emphasizes engineering concepts commonly found in distributed systems, including asynchronous messaging, service-to-service communication, caching, observability, security, and automated database migrations.

The platform consists of an API Gateway, User Service, Product Service, PostgreSQL, RabbitMQ, Redis, Nginx, and a complete monitoring stack running together through Docker Compose.

---

# 🏗️ System Architecture

The platform follows an API Gateway architecture where all client requests pass through a single entry point before being routed to independent backend services.

<p align="center">
<img src="screenshots/architecture.png" alt="System Architecture" width="100%">
</p>

### Core Components

| Component | Responsibility |
|-----------|----------------|
| API Gateway | Routing, authentication, authorization, rate limiting, caching and proxying |
| User Service | User management and event publishing |
| Product Service | Product management and event consumption |
| PostgreSQL | Persistent relational database |
| RabbitMQ | Asynchronous service communication |
| Redis | High-speed caching layer |
| Flyway | Database schema versioning |
| Nginx | Reverse proxy |
| OpenTelemetry | Distributed tracing |
| Jaeger | Trace visualization |
| Prometheus | Metrics collection |
| Grafana | Metrics dashboards |
| Loki + Promtail | Centralized logging |

> **Design Goal:** Keep services loosely coupled while providing centralized routing, observability, and reliable asynchronous communication.

---

# ✨ Key Features

| Feature | Description |
|----------|-------------|
| 🌐 API Gateway | Single entry point with centralized routing and request handling |
| 🔐 Authentication | JWT-based authentication with Role-Based Access Control (RBAC) |
| ⚡ Event-Driven Architecture | RabbitMQ-powered asynchronous communication between services |
| 🔁 Retry & DLQ | Automatic retry mechanism with Dead Letter Queue for failed events |
| 🗄 PostgreSQL + Flyway | Persistent storage with version-controlled database migrations |
| 🚀 Redis Cache | High-speed caching layer for improved response times |
| 📈 Observability | Distributed tracing, centralized logging and metrics collection |
| 🐳 Dockerized | Entire platform runs using Docker Compose |
| 📄 API Documentation | Interactive Swagger UI for exploring endpoints |
| ❤️ Health Monitoring | Built-in health endpoints for infrastructure and services |

---


# 🔄 Request Lifecycle

Every client request follows a single, predictable path through the platform.

```mermaid
sequenceDiagram

participant Client
participant Nginx
participant Gateway
participant UserService
participant PostgreSQL

Client->>Nginx: HTTP Request
Nginx->>Gateway: Forward Request
Gateway->>UserService: Route Request
UserService->>PostgreSQL: Read / Write Data
PostgreSQL-->>UserService: Response
UserService-->>Gateway: HTTP Response
Gateway-->>Nginx: Response
Nginx-->>Client: JSON Response
```

### Request Processing

1. The client sends an HTTP request.
2. Nginx forwards the request to the API Gateway.
3. The Gateway authenticates, authorizes and routes the request.
4. The appropriate microservice processes the business logic.
5. Data is read from or written to PostgreSQL.
6. The response is returned to the client through the Gateway.

---

# 📡 Event Lifecycle

Not every operation requires an immediate response. To keep services loosely coupled, the platform uses RabbitMQ for asynchronous communication.

```mermaid
sequenceDiagram

participant UserService
participant RabbitMQ
participant ProductService
participant RetryQueue
participant DLQ

UserService->>RabbitMQ: Publish user.created

RabbitMQ->>ProductService: Deliver Event

alt Processing Successful

ProductService-->>RabbitMQ: ACK

else Processing Failed

ProductService->>RetryQueue: Retry Message

RetryQueue->>RabbitMQ: Re-deliver Message

alt Retry Successful

ProductService-->>RabbitMQ: ACK

else Retry Failed

ProductService->>DLQ: Dead Letter Queue

end

end
```

### Event Processing

1. User Service publishes a `user.created` event after successfully creating a user.
2. RabbitMQ delivers the event to the Product Service.
3. If processing succeeds, the message is acknowledged.
4. Failed messages are moved to a Retry Queue.
5. Messages that continue to fail are routed to a Dead Letter Queue (DLQ) for later inspection.

---

# 🚀 Quick Start

## Prerequisites

Ensure the following are installed before running the project:

- Docker Desktop
- Git

---

## Clone the Repository

```bash
git clone https://github.com/<YOUR_GITHUB_USERNAME>/API-Gateway.git

cd API-Gateway
```

---

## Configure Environment Variables

Create a local environment file.

```bash
cp .env.example .env
```

Update the values if required.

---

## Start the Platform

```bash
docker compose up -d --build
```

This command starts:

- API Gateway
- User Service
- Product Service
- PostgreSQL
- RabbitMQ
- Redis
- Nginx
- Jaeger
- Loki
- Promtail

---

## Verify Services

| Service | URL |
|---------|-----|
| API Gateway | http://localhost:3000 |
| Nginx | http://localhost:8080 |
| RabbitMQ | http://localhost:15672 |
| Jaeger | http://localhost:16686 |
| Swagger UI | http://localhost:3000/docs |

---

## Stop the Platform

```bash
docker compose down
```

To remove all volumes:

```bash
docker compose down -v
```

---

# 📚 API Reference

## User Service

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/v1/users` | Retrieve all users |
| POST | `/api/v1/users` | Create a new user |

---

## Product Service

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/v1/products` | Retrieve all products |

---

## System Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/health` | Service health check |
| `/metrics` | Application metrics |
| `/metrics/prometheus` | Prometheus metrics |
| `/docs` | Swagger API documentation |

---

# 📈 Monitoring & Observability

The platform includes an observability stack to monitor application health and simplify debugging across services.

| Tool | Purpose |
|------|---------|
| OpenTelemetry | Distributed tracing |
| Jaeger | Trace visualization |
| Prometheus | Metrics collection |
| Loki | Centralized log storage |
| Promtail | Log collection |
| Structured Logging | Correlates requests across services |

These components provide visibility into request flow, application performance, and failures across the microservices ecosystem.

---

# 🚀 Future Improvements

Potential enhancements include:

- Kubernetes deployment
- CI/CD pipeline with GitHub Actions
- Circuit Breaker pattern
- Distributed configuration management
- Service discovery improvements
- Refresh token authentication
- Horizontal scaling
- Integration testing pipeline

---

