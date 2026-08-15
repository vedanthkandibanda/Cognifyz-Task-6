const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();


const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(express.static("public"));

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.getConnection()
    .then(connection => {
        console.log("MySQL connected successfully");
        connection.release();
    })
    .catch(error => {
        console.log("MySQL connection failed");
        console.log(error.message);
    });

function authenticateToken(request, response, next) {
    const authHeader = request.headers.authorization

    if (!authHeader) {
        return response.status(401).json({
            message: "Access token required"
        })
    }

    const token = authHeader.split(" ")[1]

    if (!token) {
        return response.status(401).json({
            message: "Access token required"
        })
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        request.user = decoded

        next()

    } catch (error) {
        return response.status(403).json({
            message: "Invalid or expired token"
        })
    }
}

app.get("/api/profile", authenticateToken, async (request, response) => {
    try {
        const query = `
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `

        const [users] = await db.execute(
            query,
            [request.user.id]
        )

        if (users.length === 0) {
            return response.status(404).json({
                message: "User not found"
            })
        }

        response.json(users[0])

    } catch (error) {
        console.log(error)

        response.status(500).json({
            message: "Server error"
        })
    }
})

app.get("/", (request, response) => {
    response.render("index");
});

app.post("/api/register", async (request, response) => {
    try {
        const {name, email, password} = request.body;

        if (!name || !email || !password) {
            return response.status(400).send("All fields are required");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const query = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        await db.execute(query, [name, email, hashedPassword]);

        response.send("User registered successfully");

    } catch (error) {
        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return response.status(409).send("Email already exists");
        }

        response.status(500).send("Server error");
    }
});

app.post("/api/login", async (request, response) => {
    try {
        const {email, password} = request.body;

        if (!email || !password) {
            return response.status(400).send("Email and password are required");
        }

        const query = `
            SELECT id, name, email, password
            FROM users
            WHERE email = ?
        `;

        const [users] = await db.execute(query, [email]);

        if (users.length === 0) {
            return response.status(401).send("Invalid email or password");
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return response.status(401).send("Invalid email or password");
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        response.json({
            message: "Login successful",
            token: token
        });

    } catch (error) {
        console.log(error);
        response.status(500).send("Server error");
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});