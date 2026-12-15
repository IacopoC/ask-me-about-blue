import { generateChatResponse } from "../services/chat.service.js";

export const sendMessage = async (request, response) => {
    try {
        const { messages } = request.body;

        if(!Array.isArray(messages) || messages.length === 0) {
            return response.status(400).json({
                error: "Messages are required"
            });
        }

        const data = await generateChatResponse(messages);
        return response.status(200).json(data);

    } catch (error) {
        console.error("Error during chat request:", error);

        return response.status(500).json({
            error: "Error during generation response"
        });
    }
}