
require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = 3000;

// Check API key
if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing from .env");
}

// OpenAI client
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Security middleware
app.use(helmet());
app.use(express.json({ limit: "20kb" }));

// Frontend folder
app.use(express.static(path.join(__dirname, "public")));

// Rate limiting
const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Too many requests. Please try again later."
    }
});

// AI chat endpoint
app.post("/api/chat", chatLimiter, async (req, res) => {
    try {
        const messages = req.body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please provide a message."
            });
        }

        if (messages.length > 20) {
            return res.status(400).json({
                error: "Too many messages."
            });
        }

        const validMessages = messages.every(message =>
            message &&
            ["user", "assistant"].includes(message.role) &&
            typeof message.content === "string" &&
            message.content.trim().length > 0 &&
            message.content.length <= 5000
        );

        if (!validMessages) {
            return res.status(400).json({
                error: "Invalid message format."
            });
        }

        const response = await client.responses.create({
            model: "gpt-4.1-mini",
            input: messages.map(message => ({
                role: message.role,
                content: message.content
            }))
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {
        console.error("OpenAI Error:", error.message);

        res.status(500).json({
            error: "AI service temporarily unavailable."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("       NOVA AI BACKEND");
    console.log("--------------------------------");
    console.log(`Server running: http://localhost:${PORT}`);
    console.log("Backend: CommonJS");
    console.log("Security: Enabled");
    console.log("--------------------------------");
});
