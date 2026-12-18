import { z } from "zod";

export const chatRequestSchema = z.object({

    messages: z.array(
        z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string()
                .trim()
                .min(1, "Message cannot be empty")
                .max(4000, "Message is too long")

        }).strict()
    )
        .min(1, "At least one message is required")
        .max(20, "Too many messages")

}).strict();