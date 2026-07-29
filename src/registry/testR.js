const registry = require("./serviceRegistry");

registry.register("users", "http://localhost:4001");
registry.register("users", "http://localhost:4002");
registry.register("products", "http://localhost:5001");

console.log(registry.getInstances("users"));
console.log(registry.getInstances("products"));