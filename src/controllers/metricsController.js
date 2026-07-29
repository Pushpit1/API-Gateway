const { getMetrics } = require("../services/metricsService");

const getAllMetrics = (req, res) => {

    res.json(getMetrics());

};

module.exports = {
    getAllMetrics,
};