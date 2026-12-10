const { protect, authorize } = require("./middleware/authMiddleware");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);
const foodRoutes = require("./routes/foodRoutes");
app.use("/api/food", foodRoutes);
const donationRequestRoutes = require("./routes/donationRequestRoutes");
app.use("/api/donation-requests", donationRequestRoutes);
const deliveryRoutes = require("./routes/deliveryRoutes");
app.use("/api/deliveries", deliveryRoutes);
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FoodRescue API is running!",
        project: "FoodRescue"
    });
});
app.get("/api/auth/profile", protect, (req, res) => {
    res.json({
        success: true,
        message: "Protected route accessed successfully",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`FoodRescue server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
