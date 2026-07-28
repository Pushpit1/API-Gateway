const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Production API Gateway",
            version: "1.0.0",
            description: "Production Inspired API Gateway",
        },

        servers: [
            {
                url: "http://localhost:3000/api/v1",
            },
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },

            schemas: {
                User: {
                    type: "object",
                    properties: {
                        id: {
                            type: "integer",
                        },
                        name: {
                            type: "string",
                        },
                        email: {
                            type: "string",
                        },
                        age: {
                            type: "integer",
                        },
                    },
                },
            },
        },

        security: [
            {
                bearerAuth: [],
            },
        ],

        paths: {
            "/users": {
                get: {
                    summary: "Get all users",

                    security: [
                        {
                            bearerAuth: [],
                        },
                    ],

                    responses: {
                        200: {
                            description: "Users fetched successfully",
                        },
                    },
                },

                post: {
                    summary: "Create user",

                    security: [
                        {
                            bearerAuth: [],
                        },
                    ],

                    requestBody: {
                        required: true,

                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/User",
                                },
                            },
                        },
                    },

                    responses: {
                        201: {
                            description: "User created",
                        },
                    },
                },
            },

            "/products": {
                get: {
                    summary: "Get all products",

                    security: [
                        {
                            bearerAuth: [],
                        },
                    ],

                    responses: {
                        200: {
                            description: "Products fetched successfully",
                        },
                    },
                },
            },
        },
    },

    apis: [],
};

module.exports = swaggerJsdoc(options);