const express = require("express");
const { inMemoryUsers } = require("./authRoutes");

const router = express.Router();

router.get("/", (req, res) => {
    const sanitized = inMemoryUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        created_at: u.createdAt,
    }));

    res.json({
        success: true,
        users: sanitized,
    });
});

router.get("/:id", (req, res) => {
    const user = inMemoryUsers.find((u) => String(u.id) === String(req.params.id));
    if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
        success: true,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            created_at: user.createdAt,
        },
    });
});

module.exports = router;
