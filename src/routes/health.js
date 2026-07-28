const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.json({
        status: "UP",
        service: "API Gateway",
        version: "1.0.0",
        uptime: process.uptime().toFixed(2),
        timestamp: new Date().toISOString(),
    });
});

module.exports = router;