module.exports = {
    "/users": {
        get: {
            tags: ["Users"],
            summary: "Get All Users",
            description: "Returns all registered users.",

            security: [
                {
                    bearerAuth: [],
                },
            ],

            responses: {
                200: {
                    description: "Users fetched successfully",

                    content: {
                        "application/json": {
                            schema: {
                                type: "array",
                                items: {
                                    $ref: "#/components/schemas/User",
                                },
                            },
                        },
                    },
                },

                401: {
                    description: "Unauthorized",
                },

                403: {
                    description: "Forbidden",
                },
            },
        },

        post: {
            tags: ["Users"],
            summary: "Create User",
            description: "Create a new user.",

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
                            $ref: "#/components/schemas/RegisterRequest",
                        },
                    },
                },
            },

            responses: {
                201: {
                    description: "User created successfully",
                },

                400: {
                    description: "Bad Request",
                },

                401: {
                    description: "Unauthorized",
                },
            },
        },
    },
};