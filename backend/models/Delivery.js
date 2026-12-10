
const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
    {
        donationRequest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DonationRequest",
            required: true,
            unique: true
        },

        volunteer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: [
                "assigned",
                "collected",
                "in_transit",
                "delivered",
                "cancelled"
            ],
            default: "assigned"
        },

        pickupAddress: {
            type: String,
            required: true
        },

        deliveryAddress: {
            type: String,
            required: true
        },

        pickupTime: {
            type: Date,
            default: null
        },

        deliveredTime: {
            type: Date,
            default: null
        },

        notes: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Delivery", deliverySchema);
