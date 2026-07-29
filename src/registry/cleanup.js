const registry = require("./serviceRegistry");

function startCleanup() {
    setInterval(() => {
        registry.cleanup();
    }, 10000);
}

module.exports = startCleanup;