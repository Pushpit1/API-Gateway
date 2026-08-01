const pool = require("../db/connection");

async function getAllProducts() {
    const result = await pool.query(
        "SELECT * FROM products ORDER BY id"
    );

    return result.rows;
}

async function createProduct(name, price, stock) {
    const result = await pool.query(
        `INSERT INTO products(name,price,stock)
         VALUES($1,$2,$3)
         RETURNING *`,
        [name, price, stock]
    );

    return result.rows[0];
}

async function createProduct(name, price) {
    const result = await pool.query(
        `INSERT INTO products(name,price)
         VALUES($1,$2)
         RETURNING *`,
        [name, price]
    );

    return result.rows[0];
}

async function deleteProduct(id) {
    await pool.query(
        "DELETE FROM products WHERE id=$1",
        [id]
    );
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    deleteProduct
};