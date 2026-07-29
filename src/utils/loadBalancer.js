const registry = require("../registry/serviceRegistry");

class LoadBalancer {
    constructor(serviceName, fallbackTargets = []) {
        this.serviceName = serviceName;
        this.fallbackTargets = fallbackTargets;
        this.index = 0;
    }

    next() {
        const registryTargets =
            registry.getInstances(this.serviceName);

        const targets =
            registryTargets.length > 0
                ? registryTargets
                : this.fallbackTargets;

        if (targets.length === 0) {
            return null;
        }

        const target = targets[this.index];

        this.index =
            (this.index + 1) % targets.length;

        return target;
    }
}

module.exports = LoadBalancer;