const express = require("express");
const infoRouter = require("./info");
const router = express.Router();

const healthRouter = require("./health");
const testRouter = require("./test");

router.use("/health", healthRouter);
router.use("/test", testRouter);
router.use("/info", infoRouter);
module.exports = router;