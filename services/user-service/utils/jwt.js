const jwt = require("jsonwebtoken");

function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: "admin",
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1h",
        }
    );
}

module.exports = {
    generateToken,
};