const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const router = express.Router();

// In-memory user store for standalone serverless deployment (when not connected to external PG)
const inMemoryUsers = [
    {
        id: 1,
        name: "Admin User",
        email: "admin@example.com",
        passwordHash: "$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6x8ecJ58GduvPdUSyOGW", // Password123!
        role: "admin",
        createdAt: new Date().toISOString(),
    },
    {
        id: 2,
        name: "Demo Developer",
        email: "developer@example.com",
        passwordHash: "$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6x8ecJ58GduvPdUSyOGW", // Password123!
        role: "user",
        createdAt: new Date().toISOString(),
    },
];

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const existing = inMemoryUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
            return res.status(409).json({ success: false, message: "User already exists with this email" });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = {
            id: inMemoryUsers.length + 1,
            name: name || email.split("@")[0],
            email,
            passwordHash,
            role: "admin",
            createdAt: new Date().toISOString(),
        };
        inMemoryUsers.push(newUser);

        res.status(201).json({
            success: true,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                created_at: newUser.createdAt,
            },
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Registration failed: " + err.message });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const user = inMemoryUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const secret = process.env.JWT_SECRET || "supersecretkey";
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role || "admin" },
            secret,
            { expiresIn: "24h" }
        );

        res.json({
            success: true,
            token,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Login failed: " + err.message });
    }
});

module.exports = {
    router,
    inMemoryUsers,
};
