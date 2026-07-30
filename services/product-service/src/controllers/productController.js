const products = require("../data/products");

const getAllProducts = (req, res) => {
    res.status(200).json({
        success: true,
        count: products.length,
        data: products,
    });
};

const getProductById = (req, res) => {
    const id = Number(req.params.id);

    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: "Product not found",
        });
    }

    res.status(200).json({
        success: true,
        data: product,
    });
};

const createProduct = (req, res) => {
    const { name, price, stock } = req.body;

    const newProduct = {
        id: products.length + 1,
        name,
        price,
        stock,
    };

    products.push(newProduct);

    res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: newProduct,
    });
};

const updateProduct = (req, res) => {
    const id = Number(req.params.id);

    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: "Product not found",
        });
    }

    const { name, price, stock } = req.body;

    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;

    res.status(200).json({
        success: true,
        message: "Product updated successfully",
        data: product,
    });
};

const deleteProduct = (req, res) => {
    const id = Number(req.params.id);

    const index = products.findIndex((p) => p.id === id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Product not found",
        });
    }

    const deletedProduct = products.splice(index, 1);

    res.status(200).json({
        success: true,
        message: "Product deleted successfully",
        data: deletedProduct[0],
    });
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};