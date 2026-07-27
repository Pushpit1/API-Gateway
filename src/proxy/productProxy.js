const createProxy = require("./createProxy");
const services = require("../config/services");

module.exports = createProxy(services.products);