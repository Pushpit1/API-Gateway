require("dotenv").config();

const jwt = require("jsonwebtoken");

const token = jwt.sign(
    {
        userId: 1,
        name: "Local demo administrator",
        role: "admin",
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "1h",
    }
);

console.log("\nGenerated JWT:\n");
console.log(token);