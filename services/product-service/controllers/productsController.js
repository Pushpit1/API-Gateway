const productRepository = require("../repositories/productRepository");

const getAllProducts = async (req, res) => {
    try {
        const products = await productRepository.getAllProducts();

        res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const product = await productRepository.getProductById(id);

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
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, price, stock } = req.body;

        const product = await productRepository.createProduct(
            name,
            price,
            stock
        );

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to create product",
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
};