const express = require("express");

const router = express.Router();

const healthRouter = require("./health");
const testRouter = require("./test");

router.use("/health", healthRouter);
router.use("/test", testRouter);

module.exports = router;