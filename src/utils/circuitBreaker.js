class CircuitBreaker {
    constructor(name = "default", failureThreshold = 3, recoveryTimeout = 10000) {
        this.name = name;
        this.failureThreshold = failureThreshold;
        this.recoveryTimeout = recoveryTimeout;

        this.failures = 0;
        this.state = "CLOSED";
        this.nextAttempt = Date.now();
        this.lastFailureTime = null;
    }

    canRequest() {
        if (this.state === "OPEN") {
            if (Date.now() > this.nextAttempt) {
                this.state = "HALF_OPEN";
                return true;
            }
            return false;
        }
        return true;
    }

    success() {
        this.failures = 0;
        this.state = "CLOSED";
        this.lastFailureTime = null;
    }

    failure() {
        this.failures++;
        this.lastFailureTime = new Date().toISOString();

        if (this.failures >= this.failureThreshold) {
            this.state = "OPEN";
            this.nextAttempt = Date.now() + this.recoveryTimeout;
            console.warn(`⚠️ [CircuitBreaker] Circuit for '${this.name}' OPENED until ${new Date(this.nextAttempt).toISOString()}`);
        }
    }

    reset() {
        this.failures = 0;
        this.state = "CLOSED";
        this.nextAttempt = Date.now();
        this.lastFailureTime = null;
    }

    getStatus() {
        return {
            name: this.name,
            state: this.state,
            failures: this.failures,
            threshold: this.failureThreshold,
            recoveryTimeoutMs: this.recoveryTimeout,
            nextAttempt: this.state === "OPEN" ? new Date(this.nextAttempt).toISOString() : null,
            lastFailureTime: this.lastFailureTime,
        };
    }
}

const breakers = new Map();

function getBreaker(serviceName, failureThreshold = 3, recoveryTimeout = 10000) {
    if (!breakers.has(serviceName)) {
        breakers.set(serviceName, new CircuitBreaker(serviceName, failureThreshold, recoveryTimeout));
    }
    return breakers.get(serviceName);
}

function getAllBreakerStatuses() {
    const statuses = {};
    for (const [name, breaker] of breakers.entries()) {
        statuses[name] = breaker.getStatus();
    }
    return statuses;
}

CircuitBreaker.getBreaker = getBreaker;
CircuitBreaker.getAllBreakerStatuses = getAllBreakerStatuses;

module.exports = CircuitBreaker;
