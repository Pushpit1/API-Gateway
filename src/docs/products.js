module.exports = {
    "/products": {
        get: {
            tags: ["Products"],
            summary: "Get All Products",
            description: "Returns all available products.",

            security: [
                {
                    bearerAuth: [],
                },
            ],

            responses: {
                200: {
                    description: "Products fetched successfully",

                    content: {
                        "application/json": {
                            schema: {
                                type: "array",
                                items: {
                                    $ref: "#/components/schemas/Product",
                                },
                            },
                        },
                    },
                },

                401: {
                    description: "Unauthorized",
                },
            },
        },
    },
};