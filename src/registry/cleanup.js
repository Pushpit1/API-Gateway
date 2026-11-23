const registry = require("./serviceRegistry");

let intervalId = null;

function startCleanup(intervalMs = 15000, timeoutMs = 30000) {
    if (intervalId) return intervalId;

    intervalId = setInterval(() => {
        registry.cleanup(timeoutMs);
    }, intervalMs);

    if (intervalId.unref) {
        intervalId.unref(); // Allow node process to exit cleanly
    }

    return intervalId;
}

function stopCleanup() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
}

module.exports = startCleanup;
module.exports.stopCleanup = stopCleanup;
