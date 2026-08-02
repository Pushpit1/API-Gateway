const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access token required",
        });
    }

    const token = authHeader.split(" ")[1];

    console.log("\n========== JWT DEBUG ==========");
    console.log("JWT_SECRET =", process.env.JWT_SECRET);
    console.log("TOKEN =", token);

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log("DECODED =", decoded);

        req.user = decoded;

        next();

    } catch (err) {

        console.log("VERIFY ERROR =", err.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });

    }
};

module.exports = authenticate;