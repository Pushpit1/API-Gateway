const asyncHandler = require("../utils/asyncHandler");
const config = require("../config");

const getHealth = asyncHandler(async (req, res) => {

    res.success(
        {
            status: "UP",
            uptime: process.uptime(),
            environment: config.nodeEnv,
            timestamp: new Date().toISOString()
        },
        "API Gateway is healthy"
    );

});

module.exports = {
    getHealth
};