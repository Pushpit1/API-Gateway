const crypto = require("crypto");

const requestId = (req, res, next) => {
    req.requestId = crypto.randomUUID();

    next();
};

module.exports = requestId;