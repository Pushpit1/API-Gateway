const express = require("express");

const router = express.Router();

const validateRequest = require("../middleware/validateRequest");

router.post("/", validateRequest, (req, res) => {
    res.json({
        success: true,
        message: "Valid request",
        data: req.body
    });
});

module.exports = router;