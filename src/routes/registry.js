const express = require("express");
const router = express.Router();

const registry = require("../registry/serviceRegistry");

router.post("/register", (req, res) => {
    const { service, url } = req.body;

    if (!service || !url) {
        return res.status(400).json({
            success: false,
            message: "service and url are required",
        });
    }

    registry.register(service, url);

    res.json({
        success: true,
        message: "Service registered successfully",
        instances: registry.getInstances(service),
    });
});

module.exports = router;

router.delete("/deregister", (req, res) => {
    const { service, url } = req.body;

    if (!service || !url) {
        return res.status(400).json({
            success: false,
            message: "service and url are required",
        });
    }

    registry.deregister(service, url);

    res.json({
        success: true,
        message: "Service deregistered successfully",
        instances: registry.getInstances(service),
    });
});