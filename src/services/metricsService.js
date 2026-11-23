const metricsStore = require("../metrics/metricsStore");

const getMetrics = () => {
    return metricsStore.getSummary();
};

const getRecentLogs = (limit = 50, filters = {}) => {
    let logs = [...metricsStore.recentLogs];

    if (filters.method) {
        logs = logs.filter((l) => l.method.toLowerCase() === filters.method.toLowerCase());
    }
    if (filters.status) {
        const s = Number(filters.status);
        if (s >= 100 && s < 600) {
            logs = logs.filter((l) => Math.floor(l.statusCode / 100) === Math.floor(s / 100));
        }
    }
    if (filters.search) {
        const q = filters.search.toLowerCase();
        logs = logs.filter((l) => l.path.toLowerCase().includes(q) || (l.id && l.id.toLowerCase().includes(q)));
    }

    return logs.slice(0, Number(limit) || 50);
};

module.exports = {
    getMetrics,
    getRecentLogs,
    metricsStore,
};
