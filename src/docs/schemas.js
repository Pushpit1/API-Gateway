module.exports = {
    User: {
        type: "object",
        properties: {
            id: {
                type: "integer",
                example: 1,
            },
            name: {
                type: "string",
                example: "Pushpit",
            },
            email: {
                type: "string",
                example: "pushpit@example.com",
            },
            created_at: {
                type: "string",
                format: "date-time",
                example: "2026-08-02T07:01:17.088Z",
            },
        },
    },

    Product: {
        type: "object",
        properties: {
            id: {
                type: "integer",
                example: 1,
            },
            name: {
                type: "string",
                example: "MacBook Pro",
            },
            price: {
                type: "number",
                example: 1999,
            },
        },
    },

    LoginRequest: {
        type: "object",
        required: [
            "email",
            "password",
        ],
        properties: {
            email: {
                type: "string",
                example: "pushpit@example.com",
            },
            password: {
                type: "string",
                example: "password123",
            },
        },
    },

    RegisterRequest: {
        type: "object",
        required: [
            "name",
            "email",
            "password",
        ],
        properties: {
            name: {
                type: "string",
                example: "Pushpit",
            },
            email: {
                type: "string",
                example: "pushpit@example.com",
            },
            password: {
                type: "string",
                example: "password123",
            },
        },
    },

    LoginResponse: {
        type: "object",
        properties: {
            success: {
                type: "boolean",
                example: true,
            },
            token: {
                type: "string",
                example:
                    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
        },
    },

    SuccessResponse: {
        type: "object",
        properties: {
            success: {
                type: "boolean",
                example: true,
            },
            message: {
                type: "string",
                example: "Operation successful",
            },
        },
    },

    ErrorResponse: {
        type: "object",
        properties: {
            success: {
                type: "boolean",
                example: false,
            },
            message: {
                type: "string",
                example: "Unauthorized",
            },
        },
    },
};