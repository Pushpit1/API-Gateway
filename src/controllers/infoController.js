const asyncHandler = require("../utils/asyncHandler");
const config = require("../config");
const packageJson = require("../../package.json");

const getInfo = asyncHandler(async (req, res) => {

    res.success(
        {
            gateway: packageJson.name,
            version: packageJson.version,
            node: process.version,
            environment: config.nodeEnv,
logLevel: config.logLevel,
            uptime: process.uptime()
        },
        "Gateway information"
    );

});

module.exports = {
    getInfo
};