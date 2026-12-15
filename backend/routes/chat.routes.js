import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { sendMessage } from "../controllers/chat.controller.js";

const router = Router();

const aiLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "You reach the limit. Try again later"
    }
})
router.post('/', aiLimit, sendMessage)

export default router;