
const Food = require("../models/Food");

// CREATE FOOD LISTING
exports.createFood = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            quantity,
            unit,
            expiryDate,
            pickupAddress,
            image
        } = req.body;

        if (!title || !description || !category || !quantity || !expiryDate || !pickupAddress) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required food details"
            });
        }

        if (Number(quantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero"
            });
        }

        if (new Date(expiryDate) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be in the future"
            });
        }

        const food = await Food.create({
            title,
            description,
            category,
            quantity,
            unit,
            expiryDate,
            pickupAddress,
            image,
            restaurant: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Food donation created successfully",
            food
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create food listing"
        });
    }
};

// GET ALL FOOD LISTINGS
exports.getAllFood = async (req, res) => {
    try {
        const foods = await Food.find({
            status: "available",
            expiryDate: { $gt: new Date() }
        })
            .populate("restaurant", "name organizationName")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: foods.length,
            foods
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch food listings"
        });
    }
};

// GET LOGGED-IN RESTAURANT'S FOOD
exports.getMyFood = async (req, res) => {
    try {
        const foods = await Food.find({
            restaurant: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: foods.length,
            foods
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch your food listings"
        });
    }
};

// UPDATE FOOD LISTING
exports.updateFood = async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food listing not found"
            });
        }

        if (food.restaurant.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own listings"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "quantity",
            "unit",
            "expiryDate",
            "pickupAddress",
            "image"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                food[field] = req.body[field];
            }
        });

        await food.save();

        res.status(200).json({
            success: true,
            message: "Food listing updated successfully",
            food
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update food listing"
        });
    }
};

// DELETE FOOD LISTING
exports.deleteFood = async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food listing not found"
            });
        }

        if (food.restaurant.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own listings"
            });
        }

        await food.deleteOne();

        res.status(200).json({
            success: true,
            message: "Food listing deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete food listing"
        });
    }
};
