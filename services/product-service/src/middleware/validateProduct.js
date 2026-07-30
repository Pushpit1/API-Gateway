const validateProduct = (req, res, next) => {
    const { name, price, stock } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Product name is required",
        });
    }

    if (price === undefined || typeof price !== "number" || price < 0) {
        return res.status(400).json({
            success: false,
            message: "Price must be a positive number",
        });
    }

    if (stock === undefined || typeof stock !== "number" || stock < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock must be a positive number",
        });
    }

    next();
};

module.exports = validateProduct;