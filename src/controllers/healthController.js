const asyncHandler = require("../utils/asyncHandler");

const getHealth = asyncHandler(async (req, res) => {

    res.success(
        {
            status: "OK"
        },
        "API Gateway is running"
    );

});

module.exports = {
    getHealth
};