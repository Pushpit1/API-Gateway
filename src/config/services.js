module.exports = {
    users: {
        route: "/users",
        target: process.env.USER_SERVICE_URL,
    },

    products: {
        route: "/products",
        target: process.env.PRODUCT_SERVICE_URL,
    },
};