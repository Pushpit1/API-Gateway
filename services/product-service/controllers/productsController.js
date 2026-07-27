const products = [
    { id: 1, name: "Laptop", price: 800 },
    { id: 2, name: "Phone", price: 500 }
];

const getProducts = (req, res) => {
    res.json(products);
};

module.exports = { getProducts };