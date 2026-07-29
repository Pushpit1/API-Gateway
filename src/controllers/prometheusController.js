const { register } = require("../middleware/prometheusMiddleware");

const getPrometheusMetrics = async (req, res) => {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
};

module.exports = {
    getPrometheusMetrics,
};