import jwt from "jsonwebtoken";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import pool from "../config/database";

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { full_name, email, phone, password, role } = req.body;

        // 1. Validate required fields
        if (!full_name || !email || !phone || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // 2. Validate user role
        if (!["customer", "shop_owner"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Admin registration is not allowed."
            });
        }

        // 3. Validate password length
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long."
            });
        }

        // 4. Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // 5. Check whether email already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        // 6. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 7. Insert user into database
        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, full_name, email, phone, role, created_at`,
            [full_name.trim(), normalizedEmail, phone.trim(), hashedPassword, role]
        );

        // 8. Send response
        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            user: result.rows[0]
        });

    } catch (error) {
        const dbError = error as { code?: string };

        // Handle duplicate email even if two requests arrive together
        if (dbError.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};




// Login Controller
export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // 1. Validate required fields
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // 2. Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // 3. Find user in database
        const result = await pool.query(
            `SELECT id, full_name, email, phone, password_hash, role
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        // 4. Compare entered password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 5. Check JWT secret
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            throw new Error("JWT_SECRET is not configured.");
        }

        // 6. Generate JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            jwtSecret,
            { expiresIn: "1d" }
        );

        // 7. Return successful response
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};