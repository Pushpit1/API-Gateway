const { consumeUserCreated } = require("./messaging/consumer");
const { connectRabbitMQ } = require("./messaging/rabbitmq");
require("../tracing");

require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5001;

(async () => {
    await connectRabbitMQ();

    await consumeUserCreated();

    app.listen(PORT, () => {
        console.log(`🚀 ${process.env.SERVICE_NAME} running on ${PORT}`);
    });
})();