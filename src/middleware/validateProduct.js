module.exports = (req, res, next) => {

    const { name, price, stock } = req.body;

    if (!name) {
        return res.status(400).json({
            message: "Product name required"
        });
    }

    if (price == null || price < 0) {
        return res.status(400).json({
            message: "Invalid price"
        });
    }

    if (stock == null || stock < 0) {
        return res.status(400).json({
            message: "Invalid stock"
        });
    }

    next();
};