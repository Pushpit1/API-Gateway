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
            instances.push(url);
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
            (instance) => instance !== url
        );

        this.services.set(serviceName, updated);

        console.log(
            `❌ Removed ${serviceName} -> ${url}`
        );
    }

    getInstances(serviceName) {
        return this.services.get(serviceName) || [];
    }

    getAllServices() {
        return this.services;
    }
}

module.exports = new ServiceRegistry();