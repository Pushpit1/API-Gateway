const express = require("express");

const router = express.Router();

const {
    getAllMetrics,
} = require("../controllers/metricsController");

router.get("/", getAllMetrics);

module.exports = router;