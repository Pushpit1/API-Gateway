class ServiceRegistry {
    constructor() {
        this.services = new Map();
    }

    register(serviceName, url) {
        if (!this.services.has(serviceName)) {
            this.services.set(serviceName, []);
        }

        const instances = this.services.get(serviceName);

        if (!instances.includes(url)) {
           instances.push({
    url,
    lastHeartbeat: Date.now(),
});
        }

        console.log(
            `✅ Registered ${serviceName} -> ${url}`
        );
    }

    deregister(serviceName, url) {
        if (!this.services.has(serviceName)) {
            return;
        }

        const instances = this.services.get(serviceName);

        const updated = instances.filter(
    (instance) => instance.url !== url
);
        this.services.set(serviceName, updated);

        console.log(
            `❌ Removed ${serviceName} -> ${url}`
        );
    }
    heartbeat(serviceName, url) {
    const instances = this.services.get(serviceName);

    if (!instances) return false;

    const instance = instances.find(
        (i) => i.url === url
    );

    if (!instance) return false;

    instance.lastHeartbeat = Date.now();

    return true;
}

cleanup(timeout = 30000) {
    const now = Date.now();

    for (const [serviceName, instances] of this.services.entries()) {

        const alive = instances.filter(
            (instance) => now - instance.lastHeartbeat < timeout
        );

        if (alive.length !== instances.length) {
            console.log(
                `🧹 Removed ${
                    instances.length - alive.length
                } dead instance(s) from ${serviceName}`
            );
        }

        this.services.set(serviceName, alive);
    }
}

    getInstances(serviceName) {
        const instances = this.services.get(serviceName) || [];

return instances.map(instance => instance.url);
    }

    getAllServices() {
        return this.services;
    }
}

module.exports = new ServiceRegistry();