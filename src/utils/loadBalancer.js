const registry = require("../registry/serviceRegistry");

class LoadBalancer {
    constructor(serviceName, fallbackTargets = []) {
        this.serviceName = serviceName;
        this.fallbackTargets = (Array.isArray(fallbackTargets) ? fallbackTargets : [fallbackTargets]).filter(Boolean);
        this.index = 0;
    }

    next() {
        const registryTargets = registry.getInstances(this.serviceName);
        const targets = registryTargets.length > 0 ? registryTargets : this.fallbackTargets;

        if (targets.length === 0) {
            return null;
        }

        const target = targets[this.index % targets.length];
        this.index = (this.index + 1) % targets.length;
        return target;
    }

    getTargets() {
        const registryTargets = registry.getInstances(this.serviceName);
        return registryTargets.length > 0 ? registryTargets : this.fallbackTargets;
    }
}

module.exports = LoadBalancer;
