const express = require("express");
const router = express.Router();

const registry = require("../registry/serviceRegistry");

// List all registered services
router.get("/", (req, res) => {
    res.json({
        success: true,
        summary: registry.getSummary(),
        services: registry.getAllServices(),
    });
});

// Register
router.post("/register", (req, res) => {
    const { service, url } = req.body;

    if (!service || !url) {
        return res.status(400).json({
            success: false,
            message: "service and url are required",
        });
    }

    try {
        const instances = registry.register(service, url);
        res.json({
            success: true,
            message: `Service '${service}' registered successfully`,
            instances,
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// Deregister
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

// Heartbeat
router.post("/heartbeat", (req, res) => {
    const { service, url } = req.body;

    if (!service || !url) {
        return res.status(400).json({
            success: false,
            message: "service and url are required",
        });
    }

    const updated = registry.heartbeat(service, url);

    if (!updated) {
        return res.status(404).json({
            success: false,
            message: "Service instance not found",
        });
    }

    res.json({
        success: true,
        message: "Heartbeat received",
    });
});

module.exports = router;
