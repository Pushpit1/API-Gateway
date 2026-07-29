const express = require("express");

const router = express.Router();

const {
    getPrometheusMetrics,
} = require("../controllers/prometheusController");

router.get("/", getPrometheusMetrics);

module.exports = router;