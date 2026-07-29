const express = require("express");

const router = express.Router();

const { metrics } = require("../middleware/metricsMiddleware");

router.get("/", (req, res) => {

    const averageResponseTime =
        metrics.totalRequests === 0
            ? 0
            : (
                  metrics.totalResponseTime /
                  metrics.totalRequests
              ).toFixed(2);

    res.json({
        totalRequests: metrics.totalRequests,
        averageResponseTime: `${averageResponseTime} ms`,
        routes: metrics.routes,
    });
});

module.exports = router;