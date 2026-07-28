const express = require("express");
const router = express.Router();

const services = require("../config/services");
const createProxy = require("../proxy/createProxy");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

const validate = require("../middleware/validate");
const userSchema = require("../validation/userSchema");

router.use(
    "/users",
    authenticate,
    authorize("admin"),
    (req, res, next) => {
        if (req.method === "POST") {
            return validate(userSchema)(req, res, next);
        }
        next();
    },
    createProxy(services.users)
);

module.exports = router;