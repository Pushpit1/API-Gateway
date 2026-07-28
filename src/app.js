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
const {
    metricsMiddleware,
} = require("./middleware/metrics");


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

app.use("/api", routes);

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