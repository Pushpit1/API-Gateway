const getHealth = (req, res, next) => {
    try {
        res.status(200).json({
            status: "OK",
            message: "API Gateway is running"
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getHealth
};