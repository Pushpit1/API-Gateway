class LoadBalancer {
    constructor(targets) {
        this.targets = targets;
        this.index = 0;
    }

    next() {
        const target = this.targets[this.index];

        this.index = (this.index + 1) % this.targets.length;

        return target;
    }
}

module.exports = LoadBalancer;