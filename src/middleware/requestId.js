const crypto = require("crypto");

const requestId = (req, res, next) => {
    req.reqid = crypto.randomUUID();
    next();
};

module.exports = requestId;