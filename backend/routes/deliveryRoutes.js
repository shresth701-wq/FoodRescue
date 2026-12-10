
const express = require("express");
const router = express.Router();

const {
    getAvailableDeliveries,
    claimDelivery,
    getMyDeliveries,
    updateDeliveryStatus
} = require("../controllers/deliveryController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Volunteers can view available assignments
router.get(
    "/available",
    protect,
    authorize("volunteer"),
    getAvailableDeliveries
);

// Volunteer claims an assignment
router.post(
    "/claim",
    protect,
    authorize("volunteer"),
    claimDelivery
);

// Volunteer views their deliveries
router.get(
    "/my-deliveries",
    protect,
    authorize("volunteer"),
    getMyDeliveries
);

// Volunteer updates delivery progress
router.put(
    "/:id/status",
    protect,
    authorize("volunteer"),
    updateDeliveryStatus
);

module.exports = router;
