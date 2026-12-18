
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Material = require("../models/Material");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Test material routes
router.get("/test", (req, res) => {
    res.send("Material routes are working!");
});

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

// Allow only PDF files
const fileFilter = (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed!"));
    }
};

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

// Admin uploads study material
router.post(
    "/upload",
    protect,
    adminOnly,
    upload.single("file"),
    async (req, res) => {
        try {
            const { title, subject, description } = req.body;

            if (!title || !subject || !req.file) {
                return res.status(400).json({
                    message: "Title, subject and PDF file are required"
                });
            }

            const material = await Material.create({
                title,
                subject,
                description,
                fileUrl: `/uploads/${req.file.filename}`,
                uploadedBy: req.user.id
            });

            res.status(201).json({
                message: "Study material uploaded successfully",
                material
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Delete study material (Admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
    try {
        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                message: "Study material not found"
            });
        }

        // Delete PDF file from uploads folder
        const filename = path.basename(material.fileUrl);
        const filePath = path.join(__dirname, "..", "uploads", filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete material record from MongoDB
        await Material.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Study material deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get all study materials
router.get("/", protect, async (req, res) => {
    try {
        const materials = await Material.find()
            .populate("uploadedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Study materials fetched successfully",
            materials
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
