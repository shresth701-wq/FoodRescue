
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllUsers,
    updateUserStatus,
    getAllFood,
    getAllRequests,
    getAllDeliveries
} = require("../controllers/adminController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/users", getAllUsers);
router.put("/users/:id/status", updateUserStatus);
router.get("/food", getAllFood);
router.get("/requests", getAllRequests);
router.get("/deliveries", getAllDeliveries);

module.exports = router;
