const { URL } = require("url");

class ServiceRegistry {
    constructor() {
        this.services = new Map();
    }

    isValidUrl(urlStr) {
        try {
            const parsed = new URL(urlStr);
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                return false;
            }

            // SSRF Protection: Block cloud link-local metadata and internal endpoints
            const hostname = parsed.hostname.toLowerCase();
            const blockedHosts = [
                "169.254.169.254",
                "metadata.google.internal",
                "metadata.goog",
                "instance-data",
                "[fd00:ec2::254]",
                "fd00:ec2::254",
            ];

            if (blockedHosts.includes(hostname)) {
                return false;
            }

            return true;
        } catch (e) {
            return false;
        }
    }

    register(serviceName, url, isStatic = false) {
        if (!serviceName || !url) {
            throw new Error("serviceName and url are required");
        }

        if (!this.isValidUrl(url)) {
            throw new Error(`Invalid service URL: ${url}`);
        }

        if (!this.services.has(serviceName)) {
            this.services.set(serviceName, []);
        }

        const instances = this.services.get(serviceName);
        const existing = instances.find((instance) => instance.url === url);

        if (!existing) {
            instances.push({
                url,
                lastHeartbeat: Date.now(),
                healthy: true,
                isStatic: Boolean(isStatic),
                registeredAt: new Date().toISOString(),
                totalRequests: 0,
                failedRequests: 0,
            });
            console.log(`✅ Registered ${serviceName} -> ${url}${isStatic ? " (static)" : ""}`);
        } else {
            existing.lastHeartbeat = Date.now();
            existing.healthy = true;
            if (isStatic) existing.isStatic = true;
        }

        return this.getInstances(serviceName);
    }

    deregister(serviceName, url) {
        if (!this.services.has(serviceName)) {
            return false;
        }

        const instances = this.services.get(serviceName);
        const updated = instances.filter((instance) => instance.url !== url);
        this.services.set(serviceName, updated);

        console.log(`❌ Removed ${serviceName} -> ${url}`);
        return true;
    }

    heartbeat(serviceName, url) {
        const instances = this.services.get(serviceName);
        if (!instances) return false;

        const instance = instances.find((i) => i.url === url);
        if (!instance) return false;

        instance.lastHeartbeat = Date.now();
        instance.healthy = true;
        return true;
    }

    recordRequest(serviceName, url, success = true) {
        const instances = this.services.get(serviceName);
        if (!instances) return;
        const instance = instances.find((i) => i.url === url);
        if (instance) {
            instance.totalRequests = (instance.totalRequests || 0) + 1;
            if (!success) {
                instance.failedRequests = (instance.failedRequests || 0) + 1;
            }
        }
    }

    cleanup(timeout = 30000) {
        const now = Date.now();

        for (const [serviceName, instances] of this.services.entries()) {
            const alive = instances.filter(
                (instance) => instance.isStatic || (now - instance.lastHeartbeat < timeout)
            );

            if (alive.length !== instances.length) {
                console.log(
                    `🧹 Cleaned up ${instances.length - alive.length} stale instance(s) from ${serviceName}`
                );
            }

            this.services.set(serviceName, alive);
        }
    }

    getInstances(serviceName) {
        const instances = this.services.get(serviceName) || [];
        return instances
            .filter((instance) => instance.healthy !== false)
            .map((instance) => instance.url);
    }

    getAllServices() {
        const result = {};
        for (const [serviceName, instances] of this.services.entries()) {
            result[serviceName] = instances.map((inst) => ({
                url: inst.url,
                healthy: inst.healthy,
                lastHeartbeat: new Date(inst.lastHeartbeat).toISOString(),
                registeredAt: inst.registeredAt,
                totalRequests: inst.totalRequests || 0,
                failedRequests: inst.failedRequests || 0,
            }));
        }
        return result;
    }

    getSummary() {
        const list = [];
        for (const [serviceName, instances] of this.services.entries()) {
            const healthyCount = instances.filter((i) => i.healthy).length;
            list.push({
                name: serviceName,
                totalInstances: instances.length,
                healthyInstances: healthyCount,
                status: healthyCount > 0 ? "HEALTHY" : "DEGRADED",
                instances: instances.map((i) => i.url),
            });
        }
        return list;
    }
}

module.exports = new ServiceRegistry();
