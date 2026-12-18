import { generateChatResponse } from "../services/chat.service.js";
import { chatRequestSchema } from "../validators/chat.validator.js";

export const sendMessage = async (request, response) => {
    try {

        const validation = chatRequestSchema.safeParse(request.body);

        if(!validation.success) {
            return response.status(400).json({
                error: "Invalid request data",
                details: validation.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        const { messages } = validation.data;

        const data = await generateChatResponse(messages);
        return response.status(200).json(data);

    } catch (error) {
        console.error("Error during chat request:", error);

        return response.status(500).json({
            error: "Error during generation response"
        });
    }
}