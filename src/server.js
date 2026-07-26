require("dotenv").config();

const app = require("./app");
const config = require("./config");

app.listen(config.port, () => {
    console.log(
        `🚀 API Gateway running on http://localhost:${config.port}`
    );
});