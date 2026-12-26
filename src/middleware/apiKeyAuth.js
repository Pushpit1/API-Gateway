const apiKeys = require("../config/apiKeys");

module.exports = (req, res, next) => {
    const apiKey = req.header("x-api-key");

    if (!apiKey) {
        return res.status(401).json({
            success: false,
            message: "API key missing",
        });
    }

    const client = apiKeys.find((item) => item.key === apiKey);

    if (!client) {
        return res.status(401).json({
            success: false,
            message: "Invalid API key",
        });
    }

    if (!client.active) {
        return res.status(403).json({
            success: false,
            message: "API key has been revoked",
        });
    }

    req.apiClient = { name: client.name };

    next();
};