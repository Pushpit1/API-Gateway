const { connectRabbitMQ } = require("./src/messaging/rabbitmq");

require("../tracing");

const express = require("express");

const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("API Gateway is running!");
});

(async () => {
    await connectRabbitMQ();

    app.listen(PORT, () => {
        console.log(`🚀 ${process.env.SERVICE_NAME} running on ${PORT}`);
    });
})();