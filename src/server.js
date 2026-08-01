require("../tracing");

require("dotenv").config();

const validateEnv = require("./config/validateEnv");

// Validate environment
validateEnv();

const app = require("./app");
const config = require("./config");
const startCleanup = require("./registry/cleanup");
const registry = require("./registry/serviceRegistry");

const { connectRabbitMQ } = require("./messaging/rabbitmq");

(async () => {
    // Connect RabbitMQ
    await connectRabbitMQ();

    // Start HTTP Server
    const server = app.listen(config.port, () => {
        console.log(
            `🚀 API Gateway running on http://localhost:${config.port}`
        );
    });

    // Start registry cleanup
    startCleanup();

    // Register services
    registry.register(
        "users",
        process.env.USER_SERVICE_URL
    );

    if (process.env.USER_SERVICE_URL_2) {
        registry.register(
            "users",
            process.env.USER_SERVICE_URL_2
        );
    }

    registry.register(
        "products",
        process.env.PRODUCT_SERVICE_URL
    );

    // Graceful Shutdown
    const gracefulShutdown = (signal) => {
        console.log(`\n${signal} received. Starting graceful shutdown...`);

        server.close(() => {
            console.log("✅ HTTP server closed.");
            console.log("👋 Gateway shutdown complete.");
            process.exit(0);
        });

        setTimeout(() => {
            console.error("❌ Graceful shutdown timed out. Force exiting.");
            process.exit(1);
        }, 10000);
    };

    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
})();