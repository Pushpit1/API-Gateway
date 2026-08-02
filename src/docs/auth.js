module.exports = {
    "/auth/register": {
        post: {
            tags: ["Authentication"],
            summary: "Register User",
            description: "Register a new user account.",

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
                    description: "User registered successfully",
                },

                400: {
                    description: "Invalid request",
                },

                409: {
                    description: "Email already exists",
                },
            },
        },
    },

    "/auth/login": {
        post: {
            tags: ["Authentication"],
            summary: "User Login",
            description: "Authenticate user and return JWT token.",

            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/LoginRequest",
                        },
                    },
                },
            },

            responses: {
                200: {
                    description: "Login successful",

                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/LoginResponse",
                            },
                        },
                    },
                },

                401: {
                    description: "Invalid credentials",
                },
            },
        },
    },
};