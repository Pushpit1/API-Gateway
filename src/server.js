require("dotenv").config();

const validateEnv = require("./config/validateEnv");

// Validate environment
validateEnv();

const app = require("./app");
const config = require("./config");
const startCleanup = require("./registry/cleanup");

// Start HTTP Server
const server = app.listen(config.port, () => {
    console.log(
        `🚀 API Gateway running on http://localhost:${config.port}`
    );
});

startCleanup();

const registry = require("./registry/serviceRegistry");

registry.register("users", process.env.USER_SERVICE_URL);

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

// Graceful Shutdown Function
const gracefulShutdown = (signal) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);

    server.close(() => {
        console.log("✅ HTTP server closed.");
        console.log("👋 Gateway shutdown complete.");

        process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
        console.error("❌ Graceful shutdown timed out. Force exiting.");
        process.exit(1);
    }, 10000);
};

// Listen for termination signals
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));