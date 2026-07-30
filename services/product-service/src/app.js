const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const {
    metricsMiddleware,
    metricsEndpoint,
} = require("./utils/metrics");

const requestLogger = require("./middleware/requestLogger");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(metricsMiddleware);
app.use(requestLogger);

app.get("/", (req, res) => {
    res.json({
        message: "Product Service Running",
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "UP",
        service: process.env.SERVICE_NAME,
        timestamp: new Date().toISOString(),
    });
});

app.use("/products", productRoutes);
app.get("/metrics", metricsEndpoint);
app.use(notFound);

app.use(errorHandler);

module.exports = app;