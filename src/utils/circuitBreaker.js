class CircuitBreaker {
    constructor(failureThreshold = 3, recoveryTimeout = 10000) {
        this.failureThreshold = failureThreshold;
        this.recoveryTimeout = recoveryTimeout;

        this.failures = 0;
        this.state = "CLOSED";
        this.nextAttempt = Date.now();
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
    }

    failure() {
        this.failures++;

        if (this.failures >= this.failureThreshold) {
            this.state = "OPEN";
            this.nextAttempt =
                Date.now() + this.recoveryTimeout;
        }
    }
}

module.exports = CircuitBreaker;