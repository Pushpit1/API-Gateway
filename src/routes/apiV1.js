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

const { router: authRouter } = require("./authRoutes");
const userRouter = require("./userRoutes");
const productRouter = require("./productRoutes");

/**
 * Determines whether to route through the in-process handler for serverless deployments
 * when external microservice URLs are not provisioned.
 */
function isVercelStandalone(serviceTarget) {
    const isVercel = Boolean(process.env.VERCEL || process.env.ENABLE_INPROCESS_FALLBACK === "true");
    if (!isVercel) return false;
    const target = serviceTarget || "";
    const isExternal = target.startsWith("https://") ||
        (target.startsWith("http://") &&
            !target.includes("user-service") &&
            !target.includes("product-service") &&
            !target.includes("localhost") &&
            !target.includes("127.0.0.1"));
    return !isExternal;
}

function routeHandler(proxyMiddleware, fallbackRouter, serviceTarget) {
    return (req, res, next) => {
        if (isVercelStandalone(serviceTarget)) {
            return fallbackRouter(req, res, next);
        }
        return proxyMiddleware(req, res, next);
    };
}

// =======================
// Admin & Management APIs (Powers Developer Dashboard)
// =======================
router.use("/admin", adminRoutes);

// =======================
// Authentication
// =======================
// Login/Register should NOT require JWT.
// Proxied to User Service or handled in-process on serverless fallback.
router.use(
    "/auth",
    routeHandler(createProxy(services.auth), authRouter, process.env.USER_SERVICE_URL)
);

// =======================
// JWT Protected Routes
// =======================
router.use(
    "/users",
    authenticate,
    authorize("admin"),
    cache,
    routeHandler(createProxy(services.users), userRouter, process.env.USER_SERVICE_URL)
);

router.use(
    "/products",
    authenticate,
    cache,
    routeHandler(createProxy(services.products), productRouter, process.env.PRODUCT_SERVICE_URL)
);

// =======================
// API Key Protected Routes
// =======================
router.use(
    "/partner/users",
    apiKeyAuth,
    routeHandler(createProxy(services.users), userRouter, process.env.USER_SERVICE_URL)
);

router.use("/internal", internalRoutes);

// =======================
// Monitoring & Observability
// =======================
router.use("/health", healthRoutes);
router.use("/metrics", metricsRoutes);
router.use("/metrics/prometheus", prometheusRoutes);

module.exports = router;
