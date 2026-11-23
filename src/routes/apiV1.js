const express = require("express");

const router = express.Router();
const healthRoutes = require("./health");
const metricsRoutes = require("./metricsRoutes");
const prometheusRoutes = require("./prometheusRoutes");
const adminRoutes = require("./admin");
const internalRoutes = require("./internal");
const cache = require("../cache/cacheMiddleware");
const services = require("../config/services");
const createProxy = require("../proxy/createProxy");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const apiKeyAuth = require("../middleware/apiKeyAuth");

// =======================
// Admin & Management APIs (Powers Developer Dashboard)
// =======================
router.use("/admin", adminRoutes);

// =======================
// Authentication
// =======================
// Login/Register should NOT require JWT.
// They are proxied directly to the User Service.
router.use(
    "/auth",
    createProxy(services.auth)
);

// =======================
// JWT Protected Routes
// =======================
router.use(
    "/users",
    authenticate,
    authorize("admin"),
    cache,
    createProxy(services.users)
);

router.use(
    "/products",
    authenticate,
    cache,
    createProxy(services.products)
);

// =======================
// API Key Protected Routes
// =======================
router.use(
    "/partner/users",
    apiKeyAuth,
    createProxy(services.users)
);

router.use("/internal", internalRoutes);

// =======================
// Monitoring & Observability
// =======================
router.use("/health", healthRoutes);
router.use("/metrics", metricsRoutes);
router.use("/metrics/prometheus", prometheusRoutes);

module.exports = router;
