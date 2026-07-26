const express = require("express");
const logger = require("./middleware/logger");

const app = express();

// Built-in middleware to parse JSON requests
app.use(express.json());
app.use(logger);
app.get("/", (req, res) => {
    res.send("Welcome to the API Gateway!");
});

// Health Check Route
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "API Gateway is running"
    });
});

module.exports = app;