# Production Deployment Guide

This guide describes how to run and deploy the API Gateway in containerized and cloud environments.

---

## 1. Local Quickstart (Zero External Dependencies)

To run the API Gateway standalone without Docker, Redis, or PostgreSQL:

```bash
# 1. Install dependencies
npm install
npm run build:frontend

# 2. Start the Gateway
npm start
```

The gateway automatically operates with:
- Built-in graceful degradation: in-memory rate limiting when Redis is offline.
- Built-in SPA static hosting: Developer Dashboard available at `http://localhost:3000/dashboard`.
- Interactive Swagger docs at `http://localhost:3000/docs`.

---

## 2. Docker Compose Full Stack

To start the full microservices topology (API Gateway, User Service, Product Service, Redis, PostgreSQL, RabbitMQ, Jaeger, Prometheus, and Nginx):

```bash
docker-compose up --build -d
```

### Verified Port Allocations:
- **Nginx Ingress**: `http://localhost:8080`
- **API Gateway & Dashboard**: `http://localhost:3000` (or via Nginx: `http://localhost:8080/dashboard`)
- **Swagger Documentation**: `http://localhost:3000/docs`
- **User Microservice**: `http://localhost:4001`
- **Product Microservice**: `http://localhost:5001`
- **RabbitMQ Management**: `http://localhost:15672` (guest / guest)
- **Jaeger Tracing UI**: `http://localhost:16686`
- **PostgreSQL Database**: `localhost:5432`

---

## 3. Kubernetes Deployment (k8s)

Apply the validated manifests in the `k8s/` directory:

```bash
# Deploy Redis & Storage
kubectl apply -f k8s/redis-deployment.yaml
kubectl apply -f k8s/redis-service.yaml

# Deploy Microservices
kubectl apply -f k8s/user-deployment.yaml
kubectl apply -f k8s/user-service.yaml
kubectl apply -f k8s/product-deployment.yaml
kubectl apply -f k8s/product-service.yaml

# Deploy API Gateway & Ingress
kubectl apply -f k8s/gateway-deployment.yaml
kubectl apply -f k8s/gateway-service.yaml
kubectl apply -f k8s/gateway-ingress.yaml
```

### Production Readiness Features Configured:
- Multi-stage non-root container runner (`USER node`).
- Native liveness (`/api/v1/health`) and readiness checks with timeouts.
- Explicit CPU and memory resource requests and limits (`requests: 100m/128Mi`, `limits: 500m/512Mi`).

---

## 4. Alternative Low-Cost Cloud Deployment

If GCP or AWS billing accounts are constrained:
- **Render / Railway**: Deploy the root `Dockerfile`. Both backend and frontend bundle into a single container listening on `$PORT`.
- **Fly.io**: Run `fly launch` using the existing multi-stage Dockerfile.
- **Vercel / Netlify (Frontend Only)**: If you choose to host the frontend separately, point `VITE_API_URL` to your remote gateway domain.
