require("dotenv").config();
const express = require("express");

const app = express();

app.use(express.json());

// Health endpoint for orchestrators & gateway
app.get("/health", (req, res) => {
    res.json({
        status: "UP",
        service: process.env.SERVICE_NAME || "Product Service",
        timestamp: new Date().toISOString(),
    });
});

const productRoutes = require("./routes/products");

app.use("/products", productRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Product Service running on port ${PORT}`);
});