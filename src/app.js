const express = require("express");
const logger = require("./middleware/logger");
const healthRouter = require("./routes/health");

const app = express();

// Built-in middleware to parse JSON requests
app.use(express.json());

app.use(logger);

app.use("/health", healthRouter);


app.get("/", (req, res) => {
    res.send("Welcome to the API Gateway!");
});



module.exports = app;