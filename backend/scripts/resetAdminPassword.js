
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        const admin = await User.findOneAndUpdate(
            {
                email: process.env.ADMIN_EMAIL.toLowerCase(),
                role: "admin"
            },
            {
                password: hashedPassword
            },
            { returnDocument: "after" }
        );

        if (!admin) {
            console.log("Admin account not found.");
        } else {
            console.log("Admin password updated successfully!");
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.connection.close();
    }
};

resetPassword();
