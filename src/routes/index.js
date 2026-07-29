const express = require("express");
const router = express.Router();

const apiV1 = require("./apiV1");
const registryRoutes = require("./registry");

router.use("/v1", apiV1);
router.use("/registry", registryRoutes);

module.exports = router;