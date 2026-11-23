# API Gateway Security Architecture & Hardening

This document outlines the security controls implemented across the API Gateway perimeter.

---

## 1. Zero Credential Exposure Policy
- **JWT Secret Protection**: `JWT_SECRET` is never printed to logs or stdout. Previous debug logs that output `process.env.JWT_SECRET` and cleartext tokens have been completely eradicated.
- **API Key Masking**: The control plane API masks all credentials (e.g. `gw_38f...a12`). Plaintext keys are presented exactly once upon creation.
- **Safe Structured Logging**: Request loggers explicitly sanitize authorization headers and request payloads to prevent credential leakage into log aggregators (e.g. Loki, Datadog).

---

## 2. SSRF Protection & Upstream Whitelisting
- **URL Protocol Validation**: The service registry strictly validates all incoming registration targets (`http:` and `https:` protocols only).
- **Target Normalization**: Malformed URLs, arbitrary protocols, and unvalidated file schemes are rejected with HTTP 400.

---

## 3. Perimeter Defense & Header Hardening
- **Helmet**: Disables `X-Powered-By`, enforces clickjacking protection (`X-Frame-Options`), MIME-type sniffing defense (`X-Content-Type-Options`), and cross-site scripting filters.
- **CORS Policy**: Configured with strict whitelist options (`CORS_ORIGIN`) while exposing only the necessary operational headers (`X-Request-Id`, `X-Cache`).
- **Correlation Tracking**: Every request is assigned a cryptographically random UUID (`X-Request-Id`) that propagates through all downstream microservice proxies and returns in the response header.

---

## 4. Abuse Prevention & Resilience
- **Rate Limiting**: Defends against DDoS and credential-stuffing attacks with sliding-window counters (100 req/min).
- **Circuit Breakers**: Prevents cascading failures. If an upstream service repeatedly crashes or times out, the circuit opens immediately, blocking traffic until recovery.
- **Defensive Error Handling**: In production mode (`NODE_ENV=production`), internal system error stack traces are suppressed from client responses to avoid leaking infrastructure details.
