
import "dotenv/config";
import OpenAI from "openai";
import readline from "node:readline/promises";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function main() {
    console.log("\n================================");
    console.log("   MY PERSONAL AI ASSISTANT");
    console.log("================================");
    console.log("Ask me anything!");
    console.log("Type 'exit' to close.\n");

    while (true) {
        const question = await rl.question("You: ");

        if (question.toLowerCase() === "exit") {
            console.log("AI: Goodbye!");
            break;
        }

        if (!question.trim()) {
            continue;
        }

        try {
            console.log("\nAI is thinking...\n");

            const response = await client.responses.create({
                model: "gpt-4.1-mini",
                input: question
            });

            console.log("AI:", response.output_text);
            console.log("");

        } catch (error) {
            console.log("Error:", error.message);
        }
    }

    rl.close();
}

main().catch(console.error);
