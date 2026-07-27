const express = require("express");

const app = express();

app.use(express.json());

const productRoutes = require("./routes/products");

app.use("/products", productRoutes);

const PORT = 4002;

app.listen(PORT, () => {
    console.log(`Product Service running on port ${PORT}`);
});