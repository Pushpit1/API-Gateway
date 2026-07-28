module.exports = {
    users: {
        route: "/users",
        targets: [
            process.env.USER_SERVICE_URL,
            process.env.USER_SERVICE_URL_2,
        ],
    },

    products: {
        route: "/products",
        targets: [
            process.env.PRODUCT_SERVICE_URL,
        ],
    },
};