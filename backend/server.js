
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const materialRoutes = require("./routes/materialRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Make uploaded PDF files accessible
app.use("/uploads", express.static("uploads"));

// Test route
app.get("/", (req, res) => {
    res.send("Study Material Portal API is running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Material routes
app.use("/api/materials", materialRoutes);

// Start server after connecting to MongoDB
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
