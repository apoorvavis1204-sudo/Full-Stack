
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "student_management_demo_secret_change_later";

// Admin Schema
const adminSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
});

const Admin = mongoose.model("Admin", adminSchema);

// Student Schema
const studentSchema = new mongoose.Schema({
    rollNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    course: {
        type: String,
        required: true,
        trim: true
    }
});

const Student = mongoose.model("Student", studentSchema);

// Generate JWT token
function generateToken(admin) {
    return jwt.sign(
        { id: admin._id, email: admin.email },
        JWT_SECRET,
        { expiresIn: "2h" }
    );
}

// Protect student APIs
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first!"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        req.admin = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired login. Please login again."
        });
    }
}

// Home route
app.get("/", function(req, res) {
    res.send("Student Management System Backend is Working!");
});

// ADMIN REGISTRATION - only first admin can register
app.post("/register", async function(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password || password.length < 8) {
            return res.status(400).json({
                message: "Enter an email and a password of at least 8 characters."
            });
        }

        const adminCount = await Admin.countDocuments();

        if (adminCount > 0) {
            return res.status(403).json({
                message: "Admin is already registered. Please login."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = new Admin({
            email: email,
            password: hashedPassword
        });

        await admin.save();

        const token = generateToken(admin);

        res.json({
            message: "Admin registered successfully!",
            token: token
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// ADMIN LOGIN
app.post("/login", async function(req, res) {
    try {
        const { email, password } = req.body;

        const admin = await Admin.findOne({
            email: email
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password!"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password!"
            });
        }

        const token = generateToken(admin);

        res.json({
            message: "Login successful!",
            token: token
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

// GET STUDENTS
app.get("/students", verifyToken, async function(req, res) {
    try {
        const students = await Student.find();
        res.json(students);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching students"
        });
    }
});

// ADD STUDENT
app.post("/students", verifyToken, async function(req, res) {
    try {
        const newStudent = new Student(req.body);
        await newStudent.save();

        res.json({
            message: "Student added successfully!",
            student: newStudent
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Roll number already exists!"
            });
        }

        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE STUDENT
app.delete("/students/:rollNumber", verifyToken, async function(req, res) {
    try {
        const deletedStudent = await Student.findOneAndDelete({
            rollNumber: req.params.rollNumber
        });

        if (!deletedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting student"
        });
    }
});

// UPDATE STUDENT
app.put("/students/:rollNumber", verifyToken, async function(req, res) {
    try {
        const updatedStudent = await Student.findOneAndUpdate(
            { rollNumber: req.params.rollNumber },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully!",
            student: updatedStudent
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Connect MongoDB and start server
mongoose.connect("mongodb://127.0.0.1:27017/StudentDB")
.then(function() {
    console.log("MongoDB Connected Successfully!");

    app.listen(5000, function() {
        console.log("Server is running on port 5000");
    });
})
.catch(function(error) {
    console.log("MongoDB Connection Error:", error);
});
