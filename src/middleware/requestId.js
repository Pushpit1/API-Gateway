const crypto = require("crypto");

const requestId = (req, res, next) => {
    const existingId = req.headers["x-request-id"];
    // Sanitize or generate new
    const id = (typeof existingId === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(existingId))
        ? existingId
        : crypto.randomUUID();

    req.id = id;
    req.reqid = id;
    res.setHeader("X-Request-Id", id);
    next();
};

module.exports = requestId;
