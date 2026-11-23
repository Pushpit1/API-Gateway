const express = require("express");
const router = express.Router();
const apiKeyAuth = require("../middleware/apiKeyAuth");

router.get("/", apiKeyAuth, (req, res) => {
    res.json({
        success: true,
        message: "Internal API accessed successfully",
        client: req.apiClient ? req.apiClient.name : "Internal Service",
    });
});

module.exports = router;
