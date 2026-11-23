const userTargets = [process.env.USER_SERVICE_URL || "http://localhost:4001"];
if (process.env.ENABLE_USER_SERVICE_2 === "true" && process.env.USER_SERVICE_URL_2) {
    userTargets.push(process.env.USER_SERVICE_URL_2);
}

const productTargets = [process.env.PRODUCT_SERVICE_URL || "http://localhost:5001"];

module.exports = {
    auth: {
        name: "auth",
        route: "/auth",
        targets: userTargets,
    },

    users: {
        name: "users",
        route: "/users",
        targets: userTargets,
    },

    products: {
        name: "products",
        route: "/products",
        targets: productTargets,
    },
};