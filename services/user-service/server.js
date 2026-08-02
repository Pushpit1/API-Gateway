const { connectRabbitMQ } = require("./messaging/rabbitmq");
require("./tracing");

require("dotenv").config({
    path: process.env.DOTENV_CONFIG_PATH || ".env",
});

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const client = require("./metrics/metrics");

const userRoutes = require("./routes/users");
const authRoutes = require("./routes/auth");

const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({
        status: "UP",
        service: process.env.SERVICE_NAME,
        timestamp: new Date().toISOString(),
    });
});

app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 4001;

(async () => {
    await connectRabbitMQ();

    app.listen(PORT, () => {
        console.log(`🚀 ${process.env.SERVICE_NAME} running on ${PORT}`);
    });
})();