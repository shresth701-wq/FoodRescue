
const DonationRequest = require("../models/DonationRequest");
const Food = require("../models/Food");

// 1. NGO CREATES A DONATION REQUEST
exports.createRequest = async (req, res) => {
    try {
        const { foodId, requestedQuantity, message } = req.body;

        if (!foodId || !requestedQuantity || Number(requestedQuantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Food ID and a valid quantity are required"
            });
        }

        const food = await Food.findById(foodId);

        if (!food || food.status !== "available" || food.expiryDate <= new Date()) {
            return res.status(404).json({
                success: false,
                message: "Food listing is unavailable or expired"
            });
        }

        if (food.restaurant.toString() === req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot request your own food listing"
            });
        }

        if (Number(requestedQuantity) > food.quantity) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available quantity"
            });
        }

        const existingRequest = await DonationRequest.findOne({
            food: foodId,
            ngo: req.user._id,
            status: "pending"
        });

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending request for this food"
            });
        }

        const request = await DonationRequest.create({
            food: food._id,
            ngo: req.user._id,
            restaurant: food.restaurant,
            requestedQuantity: Number(requestedQuantity),
            message
        });

        res.status(201).json({
            success: true,
            message: "Donation request submitted successfully",
            request
        });

    } catch (error) {
        console.error("Create request error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to create donation request"
        });
    }
};


// 2. NGO VIEWS ITS REQUESTS
exports.getMyRequests = async (req, res) => {
    try {
        const requests = await DonationRequest.find({
            ngo: req.user._id
        })
            .populate("food")
            .populate("restaurant", "name organizationName")
            .populate("volunteer", "name phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch your requests"
        });
    }
};


// 3. RESTAURANT VIEWS INCOMING REQUESTS
exports.getRestaurantRequests = async (req, res) => {
    try {
        const requests = await DonationRequest.find({
            restaurant: req.user._id
        })
            .populate("food")
            .populate("ngo", "name organizationName phone")
            .populate("volunteer", "name phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch incoming requests"
        });
    }
};


// 4. RESTAURANT ACCEPTS OR REJECTS REQUEST
exports.updateRequestStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted or rejected"
            });
        }

        const request = await DonationRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Donation request not found"
            });
        }

        if (request.restaurant.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot manage this request"
            });
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed"
            });
        }

        if (status === "accepted") {
            const food = await Food.findById(request.food);

            if (
                !food ||
                food.status !== "available" ||
                food.expiryDate <= new Date() ||
                food.quantity < request.requestedQuantity
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Insufficient or unavailable food quantity"
                });
            }

            food.quantity -= request.requestedQuantity;

            if (food.quantity === 0) {
                food.status = "reserved";
            }

            await food.save();
        }

        request.status = status;

        if (status === "rejected") {
            request.rejectionReason = rejectionReason || "Request rejected by restaurant";
        }

        await request.save();

        res.status(200).json({
            success: true,
            message: `Donation request ${status} successfully`,
            request
        });

    } catch (error) {
        console.error("Update request error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update donation request"
        });
    }
};
