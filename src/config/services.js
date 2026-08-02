module.exports = {
    auth: {
        name: "auth",
        route: "/auth",
        targets: [
            process.env.USER_SERVICE_URL,
            process.env.USER_SERVICE_URL_2,
        ],
    },

    users: {
        name: "users",
        route: "/users",
        targets: [
            process.env.USER_SERVICE_URL,
            process.env.USER_SERVICE_URL_2,
        ],
    },

    products: {
        name: "products",
        route: "/products",
        targets: [
            process.env.PRODUCT_SERVICE_URL,
        ],
    },
};