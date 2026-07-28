const services = require("./config/services");
const createProxy = require("./proxy/createProxy");

const express = require("express");
const helmet = require("helmet");
const logger = require("./middleware/logger");
const requestId = require("./middleware/requestId");
const errorHandler = require("./middleware/errorHandler");
const routes = require("./routes");
const cors = require("cors");
const corsOptions = require("./config/cors");
const compression = require("compression");
const app = express();
const rateLimiter = require("./middleware/rateLimiter");
const authorize = require("./middleware/authorize");
const {
    metricsMiddleware,
} = require("./middleware/metrics");
const authenticate = require("./middleware/authenticate");

const metricsRoutes = require("./routes/metrics");
const healthRoutes = require("./routes/health");
app.use(requestId);
app.use(logger);
app.use(metricsMiddleware);

app.use(express.json());
app.use(helmet());
app.use(cors(corsOptions));
app.use(compression());
app.use(rateLimiter);
const responseHandler = require("./middleware/responseHandler");
app.use(responseHandler);

app.use("/api/v1", routes);

app.use(
    "/users",
    authenticate,
    authorize("admin"),
    createProxy(services.users)
);

app.use(
    "/products",
    authenticate,
    authorize("admin", "user", "manager"),
    createProxy(services.products)
);

app.use("/metrics", metricsRoutes);
app.use("/health", healthRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});

app.use(errorHandler);

module.exports = app;