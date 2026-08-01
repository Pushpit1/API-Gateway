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