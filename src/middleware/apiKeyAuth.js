const apiKeyService = require("../services/apiKeyService");

module.exports = (req, res, next) => {
    const apiKey = req.header("x-api-key");

    if (!apiKey) {
        return res.status(401).json({
            success: false,
            message: "API key missing",
        });
    }

    const keyRecord = apiKeyService.find(apiKey);

    if (!keyRecord) {
        return res.status(401).json({
            success: false,
            message: "Invalid API key",
        });
    }

    if (!keyRecord.active) {
        return res.status(403).json({
            success: false,
            message: "API key has been revoked",
        });
    }

    const client = apiKeyService.validate(apiKey);
    req.apiClient = client;

    next();
};
