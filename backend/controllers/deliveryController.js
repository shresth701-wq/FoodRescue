
const Delivery = require("../models/Delivery");
const DonationRequest = require("../models/DonationRequest");

// 1. VIEW AVAILABLE DELIVERY ASSIGNMENTS
exports.getAvailableDeliveries = async (req, res) => {
    try {
        const requests = await DonationRequest.find({
            status: "accepted"
        })
            .populate("food")
            .populate("ngo", "name phone address")
            .populate("restaurant", "name address")
            .sort({ createdAt: -1 });

        const availableRequests = [];

        for (const request of requests) {
            const existingDelivery = await Delivery.findOne({
                donationRequest: request._id
            });

            if (!existingDelivery) {
                availableRequests.push(request);
            }
        }

        res.status(200).json({
            success: true,
            count: availableRequests.length,
            requests: availableRequests
        });
    } catch (error) {
        console.error("Available deliveries error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch available deliveries"
        });
    }
};


// 2. VOLUNTEER CLAIMS A DELIVERY
exports.claimDelivery = async (req, res) => {
    try {
        const { requestId } = req.body;

        if (!requestId) {
            return res.status(400).json({
                success: false,
                message: "Donation request ID is required"
            });
        }

        const request = await DonationRequest.findById(requestId)
            .populate("food")
            .populate("ngo", "address");

        if (!request || request.status !== "accepted") {
            return res.status(404).json({
                success: false,
                message: "Accepted donation request not found"
            });
        }

        const existingDelivery = await Delivery.findOne({
            donationRequest: request._id
        });

        if (existingDelivery) {
            return res.status(409).json({
                success: false,
                message: "This delivery has already been assigned"
            });
        }

        const delivery = await Delivery.create({
            donationRequest: request._id,
            volunteer: req.user._id,
            pickupAddress: request.food.pickupAddress,
            deliveryAddress: request.ngo.address || "Address not provided"
        });

        request.volunteer = req.user._id;
        await request.save();

        res.status(201).json({
            success: true,
            message: "Delivery assigned successfully",
            delivery
        });
    } catch (error) {
        // The unique donationRequest index prevents duplicate assignments.
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Another volunteer has already claimed this delivery"
            });
        }

        console.error("Claim delivery error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to claim delivery"
        });
    }
};


// 3. VOLUNTEER VIEWS OWN DELIVERIES
exports.getMyDeliveries = async (req, res) => {
    try {
        const deliveries = await Delivery.find({
            volunteer: req.user._id
        })
            .populate({
                path: "donationRequest",
                populate: [
                    { path: "food" },
                    { path: "ngo", select: "name phone address" },
                    { path: "restaurant", select: "name phone address" }
                ]
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: deliveries.length,
            deliveries
        });
    } catch (error) {
        console.error("My deliveries error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch your deliveries"
        });
    }
};


// 4. VOLUNTEER UPDATES DELIVERY STATUS
exports.updateDeliveryStatus = async (req, res) => {
    try {
        const { status, notes } = req.body;

        const allowedTransitions = {
            assigned: ["collected"],
            collected: ["in_transit"],
            in_transit: ["delivered"]
        };

        const delivery = await Delivery.findById(req.params.id);

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found"
            });
        }

        if (delivery.volunteer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own deliveries"
            });
        }

        if (!allowedTransitions[delivery.status]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery status transition"
            });
        }

        delivery.status = status;

        if (notes !== undefined) {
            delivery.notes = notes;
        }

        if (status === "collected") {
            delivery.pickupTime = new Date();
        }

        if (status === "delivered") {
            delivery.deliveredTime = new Date();
        }

        await delivery.save();

        const request = await DonationRequest.findById(
            delivery.donationRequest
        );

        if (request) {
            if (status === "collected") {
                request.status = "collected";
            }

            if (status === "delivered") {
                request.status = "delivered";
            }

            await request.save();
        }

        res.status(200).json({
            success: true,
            message: `Delivery marked as ${status}`,
            delivery
        });
    } catch (error) {
        console.error("Update delivery error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update delivery"
        });
    }
};
