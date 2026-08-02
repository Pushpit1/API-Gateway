module.exports = {
    "/internal": {
        get: {
            tags: ["Internal"],
            summary: "Internal Endpoint",
            description:
                "Internal endpoint protected using API Key authentication.",

            security: [
                {
                    apiKeyAuth: [],
                },
            ],

            responses: {
                200: {
                    description:
                        "Internal API accessed successfully",

                    content: {
                        "application/json": {
                            example: {
                                success: true,
                                message:
                                    "Internal API accessed successfully",
                            },
                        },
                    },
                },

                401: {
                    description: "Invalid API Key",
                },
            },
        },
    },
};