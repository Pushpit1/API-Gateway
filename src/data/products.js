const { randomUUID: uuid } = require("crypto");

const products = [
    {
        id: uuid(),
        name: "Laptop",
        price: 55000,
        stock: 12
    },
    {
        id: uuid(),
        name: "Keyboard",
        price: 1500,
        stock: 30
    },
    {
        id: uuid(),
        name: "Mouse",
        price: 900,
        stock: 40
    }
];

module.exports = products;
