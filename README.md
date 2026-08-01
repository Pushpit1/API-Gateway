<div align="center">

# 🚀 API Gateway Microservices Platform

### A Production-Inspired Microservices Architecture Built with Node.js, Express, PostgreSQL, RabbitMQ, Redis, Docker and Observability Stack

![Node.js](https://img.shields.io/badge/Node.js-20-green)
![Express](https://img.shields.io/badge/Express-5-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-Message_Broker-orange)
![Redis](https://img.shields.io/badge/Redis-Cache-red)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue)
![Prometheus](https://img.shields.io/badge/Prometheus-Monitoring-orange)
![Grafana](https://img.shields.io/badge/Grafana-Dashboard-yellow)
![Jaeger](https://img.shields.io/badge/Jaeger-Tracing-green)
![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-Observability-blueviolet)

</div>

---

# 📖 Table of Contents

- Project Overview
- Problem Statement
- Why Microservices?
- Features
- Technology Stack
- System Architecture
- Folder Structure
- Request Flow
- Event Flow
- API Gateway
- User Service
- Product Service
- PostgreSQL
- Flyway
- Redis
- RabbitMQ
- Nginx
- Docker
- OpenTelemetry
- Jaeger
- Prometheus
- Grafana
- Loki
- Promtail
- API Documentation
- Running Locally
- Design Decisions
- Tradeoffs
- Future Improvements
- Interview Questions

---

# 📌 Project Overview

This project is a production-inspired backend system designed using a microservices architecture.

Instead of building a single monolithic application, the system is divided into independent services responsible for different business capabilities. Each service can be developed, deployed, monitored, and scaled independently.

The platform demonstrates how modern backend systems communicate using both synchronous HTTP requests and asynchronous event-driven messaging while maintaining reliability, scalability, and observability.

The project focuses on software engineering practices commonly found in production systems rather than simply implementing CRUD operations.

---

# 🎯 Problem Statement

Modern backend systems must support:

- Independent service deployment
- Horizontal scalability
- Fault tolerance
- Reliable communication
- Centralized monitoring
- Distributed tracing
- Database version control
- Fast response times
- Loose coupling between services

A monolithic architecture becomes increasingly difficult to maintain as applications grow.

This project demonstrates how these challenges can be addressed using a microservices architecture built around an API Gateway and event-driven communication.

---

# ⭐ Features

## API Gateway

- Centralized request routing
- Service Registry
- Load Balancing
- Health Check Endpoint
- Metrics Endpoint

---

## User Service

- Create User
- Get Users
- PostgreSQL Integration
- RabbitMQ Producer

---

## Product Service

- Create Product
- Get Products
- RabbitMQ Consumer
- Retry Queue
- Dead Letter Queue

---

## Infrastructure

- Docker Compose
- Nginx Reverse Proxy
- PostgreSQL
- Flyway
- Redis
- RabbitMQ

---

## Observability

- OpenTelemetry
- Jaeger
- Prometheus
- Grafana
- Loki
- Promtail

---

# 🛠 Technology Stack

| Category | Technology |
|-----------|------------|
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Cache | Redis |
| Messaging | RabbitMQ |
| Reverse Proxy | Nginx |
| Migrations | Flyway |
| Containerization | Docker |
| Monitoring | Prometheus |
| Dashboard | Grafana |
| Logging | Loki |
| Log Collection | Promtail |
| Tracing | OpenTelemetry + Jaeger |

---

# 🏗 High Level Architecture

Coming in the next section...
