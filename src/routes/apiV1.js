const express = require("express");

const router = express.Router();

const services = require("../config/services");
const createProxy = require("../proxy/createProxy");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

router.use(
    "/users",
    authenticate,
    authorize("admin"),
    createProxy(services.users)
);

router.use(
    "/products",
    authenticate,
    authorize("admin", "user", "manager"),
    createProxy(services.products)
);

module.exports = router;