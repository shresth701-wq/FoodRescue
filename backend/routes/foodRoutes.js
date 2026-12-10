
const express = require("express");
const router = express.Router();

const {
    createFood,
    getAllFood,
    getMyFood,
    updateFood,
    deleteFood
} = require("../controllers/foodController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Anyone logged in can view available donations
router.get("/", protect, getAllFood);

// Restaurant-specific routes
router.post("/", protect, authorize("restaurant"), createFood);
router.get("/my-listings", protect, authorize("restaurant"), getMyFood);
router.put("/:id", protect, authorize("restaurant"), updateFood);
router.delete("/:id", protect, authorize("restaurant"), deleteFood);

module.exports = router;
