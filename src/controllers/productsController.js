const { randomUUID: uuid } = require("crypto");
const products = require("../data/products");

exports.getProducts = (req, res) => {
    res.json(products);
};

exports.getProduct = (req, res) => {
    const product = products.find(
        p => p.id === req.params.id
    );

    if (!product) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    res.json(product);
};

exports.createProduct = (req, res) => {
    const product = {
        id: uuid(),
        ...req.body
    };

    products.push(product);

    res.status(201).json(product);
};

exports.updateProduct = (req, res) => {
    const index = products.findIndex(
        p => p.id === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    products[index] = {
        ...products[index],
        ...req.body
    };

    res.json(products[index]);
};

exports.deleteProduct = (req, res) => {
    const index = products.findIndex(
        p => p.id === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    products.splice(index, 1);

    res.json({
        success: true,
        message: "Product deleted"
    });
};
