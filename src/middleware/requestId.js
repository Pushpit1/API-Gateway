const crypto = require("crypto");

const requestId = (req, res, next) => {
    req.id = crypto.randomUUID();
    next();
};

module.exports = requestId;