const express = require("express");
const helmet = require("helmet");
const notFound = require("./middleware/notFound");
const logger = require("./middleware/logger");
const requestId = require("./middleware/requestId");
const errorHandler = require("./middleware/errorHandler");
const limiter = require("./middleware/rateLimiter");
const routes = require("./routes");
const cors = require("cors");
const corsConfig = require("./config/cors");
const compression = require("compression");
const app = express();
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");
const metricsMiddleware = require("./middleware/metricsMiddleware");
const metricsRoutes = require("./routes/metricsRoutes");
const responseHandler = require("./middleware/responseHandler");
const healthRoutes = require("./routes/health");
const structuredLogger = require("./middleware/structuredLogger");
const {
    prometheusMiddleware,
} = require("./middleware/prometheusMiddleware");

const prometheusRoutes = require("./routes/prometheusRoutes");
app.use(express.json());

app.use(helmet());
app.use(cors(corsConfig));
app.use(compression());

app.use(limiter);

app.use(requestId);
app.use(structuredLogger);
app.use(logger);
app.use(metricsMiddleware);
app.use(prometheusMiddleware);

app.use(responseHandler);

app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
); 
app.use("/metrics", metricsRoutes);
app.use("/metrics/prometheus", prometheusRoutes);

app.use("/api", routes);
app.use("/health", healthRoutes);

app.use(notFound);

app.use(errorHandler);

module.exports = app;