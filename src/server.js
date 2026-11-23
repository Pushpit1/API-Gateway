require("../tracing");
require("dotenv").config();

const validateEnv = require("./config/validateEnv");
validateEnv();

const app = require("./app");
const config = require("./config");
const startCleanup = require("./registry/cleanup");
const registry = require("./registry/serviceRegistry");
const { connectRabbitMQ } = require("./messaging/rabbitmq");

const PORT = process.env.PORT || config.port || 3000;

(async () => {
    // Attempt RabbitMQ connection (graceful fallback if unavailable)
    await connectRabbitMQ();

    // Start HTTP Server
    const server = app.listen(PORT, () => {
        console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
        console.log(`📖 API Documentation available at http://localhost:${PORT}/docs`);
        console.log(`📊 Health check at http://localhost:${PORT}/api/v1/health`);
    });

    // Start background service registry heartbeat cleanup
    const cleanupTimer = startCleanup();

    // Register initial default upstream services as static persistent services
    const userServiceUrl = process.env.USER_SERVICE_URL || "http://localhost:4001";
    registry.register("auth", userServiceUrl, true);
    registry.register("users", userServiceUrl, true);

    if (process.env.ENABLE_USER_SERVICE_2 === "true" && process.env.USER_SERVICE_URL_2) {
        registry.register("users", process.env.USER_SERVICE_URL_2, true);
    }

    const productServiceUrl = process.env.PRODUCT_SERVICE_URL || "http://localhost:5001";
    registry.register("products", productServiceUrl, true);

    // Graceful Shutdown
    const gracefulShutdown = (signal) => {
        console.log(`\n${signal} received. Starting graceful shutdown...`);

        if (cleanupTimer) {
            clearInterval(cleanupTimer);
        }

        server.close(() => {
            console.log("✅ HTTP server closed.");
            console.log("👋 Gateway shutdown complete.");
            process.exit(0);
        });

        setTimeout(() => {
            console.error("❌ Graceful shutdown timed out. Force exiting.");
            process.exit(1);
        }, 5000);
    };

    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
})();
