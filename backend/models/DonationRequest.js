
const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
    {
        food: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: true
        },

        ngo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        requestedQuantity: {
            type: Number,
            required: true,
            min: 1
        },

        message: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "pending",
                "accepted",
                "rejected",
                "collected",
                "delivered",
                "cancelled"
            ],
            default: "pending"
        },

        volunteer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        rejectionReason: {
            type: String,
            default: ""
        },

        pickupDate: {
            type: Date,
            default: null
        },

        deliveryDate: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "DonationRequest",
    donationRequestSchema
);
