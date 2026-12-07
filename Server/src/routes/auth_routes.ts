import { Router } from "express";
import { registerUser } from "../controllers/auth_controller";

const router = Router();

// Customer and Shop Owner Registration
router.post("/register", registerUser);

export default router;
