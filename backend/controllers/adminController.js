
const User = require("../models/User");
const Food = require("../models/Food");
const DonationRequest = require("../models/DonationRequest");
const Delivery = require("../models/Delivery");

// ADMIN DASHBOARD STATISTICS
exports.getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            restaurants,
            ngos,
            volunteers,
            totalFood,
            availableFood,
            totalRequests,
            pendingRequests,
            acceptedRequests,
            totalDeliveries,
            completedDeliveries,
            activeDeliveries
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "restaurant" }),
            User.countDocuments({ role: "ngo" }),
            User.countDocuments({ role: "volunteer" }),
            Food.countDocuments(),
            Food.countDocuments({ status: "available" }),
            DonationRequest.countDocuments(),
            DonationRequest.countDocuments({ status: "pending" }),
            DonationRequest.countDocuments({ status: "accepted" }),
            Delivery.countDocuments(),
            Delivery.countDocuments({ status: "delivered" }),
            Delivery.countDocuments({
                status: { $in: ["assigned", "collected", "in_transit"] }
            })
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                restaurants,
                ngos,
                volunteers,
                totalFood,
                availableFood,
                totalRequests,
                pendingRequests,
                acceptedRequests,
                totalDeliveries,
                completedDeliveries,
                activeDeliveries
            }
        });
    } catch (error) {
        console.error("Admin stats error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to load admin statistics"
        });
    }
};

// VIEW ALL USERS
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

// UPDATE USER ACTIVE STATUS
exports.updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "A valid isActive value is required"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts cannot be disabled here"
            });
        }

        user.isActive = isActive;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update user status"
        });
    }
};

// VIEW ALL FOOD LISTINGS
exports.getAllFood = async (req, res) => {
    try {
        const food = await Food.find()
            .populate("restaurant", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: food.length,
            food
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch food listings"
        });
    }
};

// VIEW ALL DONATION REQUESTS
exports.getAllRequests = async (req, res) => {
    try {
        const requests = await DonationRequest.find()
            .populate("food")
            .populate("ngo", "name email")
            .populate("restaurant", "name email")
            .populate("volunteer", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch donation requests"
        });
    }
};

// VIEW ALL DELIVERIES
exports.getAllDeliveries = async (req, res) => {
    try {
        const deliveries = await Delivery.find()
            .populate("volunteer", "name email")
            .populate({
                path: "donationRequest",
                populate: [
                    { path: "food" },
                    { path: "ngo", select: "name email" },
                    { path: "restaurant", select: "name email" }
                ]
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: deliveries.length,
            deliveries
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch deliveries"
        });
    }
};
