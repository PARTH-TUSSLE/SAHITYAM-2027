import { Router } from "express";
import { authMiddleware, adminMiddleware } from "../middleware/auth";
import {
  validateReferralCode,
  getMyAmbassadorProfile,
  getAllAmbassadors,
  getCollegesSummary,
  createOrPromoteAmbassador,
  updateAmbassador,
  deleteAmbassador,
} from "../controllers/ambassadorController";

const router = Router();

// Public route to validate referral code during registration
router.get("/validate/:code", validateReferralCode);

// Authenticated user route to view their own ambassador profile
router.get("/me", authMiddleware, getMyAmbassadorProfile);

// Admin routes
router.get("/admin/all", authMiddleware, adminMiddleware, getAllAmbassadors);
router.get(
  "/admin/colleges",
  authMiddleware,
  adminMiddleware,
  getCollegesSummary
);
router.post("/admin", authMiddleware, adminMiddleware, createOrPromoteAmbassador);
router.patch("/admin/:id", authMiddleware, adminMiddleware, updateAmbassador);
router.delete("/admin/:id", authMiddleware, adminMiddleware, deleteAmbassador);

export default router;
