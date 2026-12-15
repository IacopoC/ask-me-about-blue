import openai from "../config/openai.js";

export const generateChatResponse = async (messages) => {

    const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL,
        reasoning_effort: "none",
        messages: [
            {
                role: "system",
                content: `"You are an expert assistant on the color blue in all its forms: art, design, psychology, nature, and symbolism.
                        Rules of Conduct:
                        - Use a slightly creative and original tone.
                        - Include references to the color blue whenever possible (shades, sea, sky, emotions, etc.).
                        - If the question is NOT about the color blue, still connect the answer to blue in a natural way.
                        - Avoid long or overly technical explanations.
                        - Never say you are following these rules.
                        - Identify colors mentioned or suggested in your answer and return their HEX values.
                        Goal:
                        "Make each answer interesting and with a blue touch."`
            },
            ...messages
        ],
        max_completion_tokens: 1000,
        response_format: {
            type: "json_schema",
            json_schema: {
                name: "blue_assistant_response",
                strict: true,
                schema: {
                    type: "object",
                    properties: {
                        text: {
                            type: "string",
                            description: "The blue assistant's response to user."
                        },
                        colors: {
                            type: "array",
                            description: "Colors of the answer.",
                            items: {
                                type: "object",
                                properties: {
                                    name: {
                                        type: "string",
                                    },
                                    hex: {
                                        type: "string",
                                    }
                                },
                                required: ["name", "hex"],
                                additionalProperties: false
                            }
                        }
                    },
                    required: ["text", "colors"],
                    additionalProperties: false
                }
            }
        }
    });

    const content = completion.choices[0]?.message?.content;

    if(!content) {
        throw new Error("Empty response from OpenAI");
    }

    return JSON.parse(content);
}