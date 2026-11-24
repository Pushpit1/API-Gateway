require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const swaggerUi = require("swagger-ui-express");

const corsConfig = require("./config/cors");
const notFound = require("./middleware/notFound");
const requestId = require("./middleware/requestId");
const errorHandler = require("./middleware/errorHandler");
const limiter = require("./middleware/rateLimiter");
const structuredLogger = require("./middleware/structuredLogger");
const metricsMiddleware = require("./middleware/metricsMiddleware");
const { prometheusMiddleware } = require("./middleware/prometheusMiddleware");
const responseHandler = require("./middleware/responseHandler");
const swaggerSpec = require("./docs/swagger");
const routes = require("./routes");

const app = express();

// Trust reverse proxies
app.set("trust proxy", 1);

// Security & compression
app.use(
    helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false,
    })
);
app.use(cors(corsConfig));
app.use(compression());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Correlation ID & Observation
app.use(requestId);
app.use(structuredLogger);
app.use(metricsMiddleware);
app.use(prometheusMiddleware);
app.use(responseHandler);

// Rate limiter
app.use(limiter);

// Swagger UI Documentation
app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        customSiteTitle: "API Gateway Documentation",
    })
);
app.get("/api-docs", (req, res) => res.redirect("/docs"));

// Standard Top-Level Probes & Prometheus Metrics
app.get(["/health", "/ready", "/live"], (req, res) => {
    res.json({
        status: "UP",
        service: "API Gateway",
        version: "1.0.0",
        uptime: Number(process.uptime().toFixed(2)),
        timestamp: new Date().toISOString(),
    });
});
app.get("/metrics", require("./controllers/prometheusController").getPrometheusMetrics);

// Mount API Routes
app.use("/api", routes);

// Serve Frontend Dashboard Assets if built
const publicDistPath = path.join(__dirname, "../public");
const frontendDistPath = path.join(__dirname, "../frontend/dist");
const staticPath = fs.existsSync(publicDistPath)
    ? publicDistPath
    : (fs.existsSync(frontendDistPath) ? frontendDistPath : null);

if (staticPath) {
    app.use(express.static(staticPath, { index: false }));

    // For SPA routes visited via browser, serve index.html
    app.get(["/dashboard", "/dashboard/*", "/playground", "/services", "/routes", "/logs", "/analytics", "/security", "/settings"], (req, res) => {
        res.sendFile(path.join(staticPath, "index.html"));
    });
}

// Root endpoint: returns JSON for API consumers, or serves dashboard if browser requests HTML
app.get("/", (req, res) => {
    const acceptHeader = req.headers.accept || "";
    const prefersHtml = acceptHeader.includes("text/html") && !acceptHeader.includes("application/json");

    if (prefersHtml && staticPath && fs.existsSync(path.join(staticPath, "index.html"))) {
        return res.sendFile(path.join(staticPath, "index.html"));
    }

    res.json({
        service: "Production API Gateway",
        status: "RUNNING",
        version: "1.0.0",
        dashboard: "/dashboard",
        documentation: "/docs",
        api: "/api/v1",
        registry: "/api/registry",
        health: "/api/v1/health",
        metrics: "/api/v1/metrics",
    });
});

// 404 Catch-all
app.use(notFound);

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;
