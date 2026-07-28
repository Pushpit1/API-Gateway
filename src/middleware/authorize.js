const authorize = (...roles) => {
    return (req, res, next) => {
        console.log("=== AUTHORIZE MIDDLEWARE ===");
        console.log("Allowed:", roles);
        console.log("User:", req.user);

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        if (!roles.includes(req.user.role)) {
            console.log("❌ Access Denied");
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        console.log("✅ Access Granted");
        next();
    };
};

module.exports = authorize;