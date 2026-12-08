import { Router } from "express";
import { registerUser, loginUser } from "../controllers/auth_controller";

const router = Router();

// Customer and Shop Owner Registration
router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;
