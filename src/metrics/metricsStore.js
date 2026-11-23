class MetricsStore {
    constructor() {
        this.reset();
    }

    reset() {
        this.totalRequests = 0;
        this.successfulRequests = 0;
        this.failedRequests = 0;
        this.totalResponseTime = 0;
        this.statusCodes = {};
        this.routes = {};
        this.slowRequests = []; // max 100
        this.recentLogs = [];   // max 200
        this.latencyHistory = []; // max 500
        this.timeSeriesBuckets = new Map(); // timestamp minute -> { total, errors, totalTime }
        this.startTime = Date.now();
    }

    recordRequest(method, route, statusCode, duration, reqId, ip, service = "gateway") {
        this.totalRequests++;
        this.totalResponseTime += duration;

        if (statusCode >= 200 && statusCode < 400) {
            this.successfulRequests++;
        } else {
            this.failedRequests++;
        }

        // Status codes
        this.statusCodes[statusCode] = (this.statusCodes[statusCode] || 0) + 1;

        // Route stats
        if (!this.routes[route]) {
            this.routes[route] = {
                count: 0,
                totalTime: 0,
                methods: {},
                errors: 0,
            };
        }
        this.routes[route].count++;
        this.routes[route].totalTime += duration;
        this.routes[route].methods[method] = (this.routes[route].methods[method] || 0) + 1;
        if (statusCode >= 400) {
            this.routes[route].errors++;
        }

        // Latency history for p95/p99 calculation
        this.latencyHistory.push(duration);
        if (this.latencyHistory.length > 500) {
            this.latencyHistory.shift();
        }

        // Slow requests ring buffer
        if (duration > 500) {
            this.slowRequests.push({
                method,
                path: route,
                duration,
                statusCode,
                timestamp: new Date().toISOString(),
                requestId: reqId,
            });
            if (this.slowRequests.length > 100) {
                this.slowRequests.shift();
            }
        }

        // Recent logs ring buffer for dashboard
        this.recentLogs.unshift({
            id: reqId,
            method,
            path: route,
            statusCode,
            duration,
            ip,
            service,
            timestamp: new Date().toISOString(),
        });
        if (this.recentLogs.length > 200) {
            this.recentLogs.pop();
        }

        // Minute bucket aggregation
        const minuteKey = new Date(Math.floor(Date.now() / 60000) * 60000).toISOString();
        if (!this.timeSeriesBuckets.has(minuteKey)) {
            // Keep max 60 minutes
            if (this.timeSeriesBuckets.size >= 60) {
                const oldest = this.timeSeriesBuckets.keys().next().value;
                this.timeSeriesBuckets.delete(oldest);
            }
            this.timeSeriesBuckets.set(minuteKey, {
                timestamp: minuteKey,
                requests: 0,
                errors: 0,
                totalDuration: 0,
            });
        }
        const bucket = this.timeSeriesBuckets.get(minuteKey);
        bucket.requests++;
        bucket.totalDuration += duration;
        if (statusCode >= 400) {
            bucket.errors++;
        }
    }

    getPercentiles() {
        if (this.latencyHistory.length === 0) {
            return { p50: 0, p95: 0, p99: 0 };
        }
        const sorted = [...this.latencyHistory].sort((a, b) => a - b);
        const p50Index = Math.floor(sorted.length * 0.5);
        const p95Index = Math.floor(sorted.length * 0.95);
        const p99Index = Math.floor(sorted.length * 0.99);

        return {
            p50: sorted[p50Index] || 0,
            p95: sorted[p95Index] || sorted[sorted.length - 1],
            p99: sorted[p99Index] || sorted[sorted.length - 1],
        };
    }

    getTimeSeries() {
        return Array.from(this.timeSeriesBuckets.values()).map((b) => ({
            timestamp: b.timestamp,
            requests: b.requests,
            errors: b.errors,
            avgLatency: b.requests > 0 ? Number((b.totalDuration / b.requests).toFixed(2)) : 0,
        }));
    }

    getSummary() {
        const avg = this.totalRequests === 0 ? 0 : Number((this.totalResponseTime / this.totalRequests).toFixed(2));
        const errorRate = this.totalRequests === 0 ? 0 : Number(((this.failedRequests / this.totalRequests) * 100).toFixed(2));
        const percentiles = this.getPercentiles();

        const formattedRoutes = {};
        for (const [r, d] of Object.entries(this.routes)) {
            formattedRoutes[r] = {
                count: d.count,
                totalTime: d.totalTime,
                averageTime: d.count === 0 ? 0 : Number((d.totalTime / d.count).toFixed(2)),
                errors: d.errors,
                methods: d.methods,
            };
        }

        return {
            totalRequests: this.totalRequests,
            successfulRequests: this.successfulRequests,
            failedRequests: this.failedRequests,
            errorRate,
            averageResponseTime: avg,
            p50ResponseTime: percentiles.p50,
            p95ResponseTime: percentiles.p95,
            p99ResponseTime: percentiles.p99,
            statusCodes: this.statusCodes,
            routes: formattedRoutes,
            slowRequests: this.slowRequests,
            recentLogs: this.recentLogs.slice(0, 50),
            timeSeries: this.getTimeSeries(),
            uptime: Number(process.uptime().toFixed(1)),
        };
    }
}

const metricsStore = new MetricsStore();
module.exports = metricsStore;
