const swaggerJsdoc = require("swagger-jsdoc");

const schemas = require("./schemas");

const auth = require("./auth");
const users = require("./users");
const products = require("./products");
const monitoring = require("./monitoring");
const internal = require("./internal");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Production API Gateway",
            version: "1.0.0",
            description:
                "Production Inspired API Gateway built with Express.js supporting JWT Authentication, API Keys, Rate Limiting, Load Balancing, Reverse Proxy, Redis Caching, RabbitMQ Messaging, Prometheus Metrics, Jaeger Tracing and Docker.",

            contact: {
                name: "Pushpit",
                email: "pushpit@example.com",
            },

            license: {
                name: "MIT",
            },
        },

        servers: [
            {
                url: "http://localhost:3000/api/v1",
                description: "Local Development",
            },
        ],

        tags: [
            {
                name: "Authentication",
                description: "Authentication APIs",
            },
            {
                name: "Users",
                description: "User Management APIs",
            },
            {
                name: "Products",
                description: "Product APIs",
            },
            {
                name: "Monitoring",
                description: "Health & Metrics",
            },
            {
                name: "Internal",
                description: "Internal APIs",
            },
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },

                apiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "x-api-key",
                },
            },

            schemas,
        },

        security: [
            {
                bearerAuth: [],
            },
        ],

        paths: {
            ...auth,
            ...users,
            ...products,
            ...monitoring,
            ...internal,
        },
    },

    apis: [],
};

module.exports = swaggerJsdoc(options);