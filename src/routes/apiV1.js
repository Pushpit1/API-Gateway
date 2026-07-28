const express = require("express");

const router = express.Router();
const cache = require("../cache/cacheMiddleware");
const services = require("../config/services");
const createProxy = require("../proxy/createProxy");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");

const userSchema = require("../validation/userSchema");

// USERS
router.use(
    "/users",
    authenticate,
    authorize("admin"),
    cache,
    createProxy(services.users)
);

// PRODUCTS
router.use(
    "/products",
    authenticate,
    cache,
    createProxy(services.products)
);

module.exports = router;