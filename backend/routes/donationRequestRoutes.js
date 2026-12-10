
const express = require("express");
const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getRestaurantRequests,
    updateRequestStatus
} = require("../controllers/donationRequestController");

const { protect, authorize } = require("../middleware/authMiddleware");

// NGO: Create a donation request
router.post(
    "/",
    protect,
    authorize("ngo"),
    createRequest
);

// NGO: View its own requests
router.get(
    "/my-requests",
    protect,
    authorize("ngo"),
    getMyRequests
);

// Restaurant: View incoming requests
router.get(
    "/restaurant-requests",
    protect,
    authorize("restaurant"),
    getRestaurantRequests
);

// Restaurant: Accept or reject a request
router.put(
    "/:id/status",
    protect,
    authorize("restaurant"),
    updateRequestStatus
);

module.exports = router;
