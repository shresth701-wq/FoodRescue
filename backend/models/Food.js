const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        unit: {
            type: String,
            default: "servings"
        },
        expiryDate: {
            type: Date,
            required: true
        },
        pickupAddress: {
            type: String,
            required: true
        },
        image: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ["available", "reserved", "collected", "expired"],
            default: "available"
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Food", foodSchema);