
require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const createAdmin = async () => {
    try {
        await connectDB();

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin details missing in .env");
        }

        const existingAdmin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase(),
            role: "admin"
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL.toLowerCase(),
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await require("mongoose").connection.close();
    }
};

createAdmin();
