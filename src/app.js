const express = require("express");
const logger = require("./middleware/logger");
const requestId = require("./middleware/requestId");
const errorHandler = require("./middleware/errorHandler");
const routes = require("./routes");


const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());
const responseHandler = require("./middleware/responseHandler");
app.use(responseHandler);

app.use("/api/v1", routes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});

app.use(errorHandler);

module.exports = app;