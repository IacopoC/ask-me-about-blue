import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { rateLimit } from "express-rate-limit"
import chatRoutes from "./routes/chat.routes.js";

dotenv.config();

const app = express();

app.set("trust proxy", 1);

const generalLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Too many requests. Try again later"
    }
})

const allowedOrigins = [
    process.env.FRONTEND_URL,
    ...(process.env.NODE_ENV !== "production" ? ["http://localhost:5173", "http://localhost:3000"]: []),
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
    if(!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
    }
    return callback(new Error("Origin not authorized in CORS"))
    },
}));

app.use(express.json({ limit: "10kb"}), generalLimit);

app.use("/api/chat", chatRoutes);
export default app;