router.get("/internal", apiKeyAuth, (req, res) => {
    res.json({
        success: true,
        message: "Internal API accessed successfully",
        client: req.apiClient.name,
    });
});