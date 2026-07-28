require("dotenv").config();

const validateEnv = require("./config/validateEnv");

// Validate environment before starting
validateEnv();

const app = require("./app");
const config = require("./config");

app.listen(config.port, () => {
    console.log(
        `🚀 API Gateway running on http://localhost:${config.port}`
    );
});