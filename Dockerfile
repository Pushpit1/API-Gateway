# ==========================================
# Stage 1: Build Frontend Dashboard
# ==========================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ==========================================
# Stage 2: Production Dependencies
# ==========================================
FROM node:20-alpine AS deps-builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# ==========================================
# Stage 3: Minimal Production Runtime
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install curl for reliable container healthchecks
RUN apk add --no-cache curl

# Copy production dependencies from deps-builder
COPY --from=deps-builder /app/node_modules ./node_modules
COPY package*.json ./

# Copy compiled frontend from frontend-builder
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Copy backend source code and tracing
COPY src ./src
COPY tracing.js ./tracing.js

# Ensure non-root file ownership
RUN chown -R node:node /app

# Switch to standard non-root user
USER node

EXPOSE 3000

# Container Healthcheck probe
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/api/v1/health || exit 1

CMD ["node", "src/server.js"]
