require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// yeh test file hai - available models check karne ke liye
async function test() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY.trim()}`);
        const data = await response.json();
        const models = data.models.map(m => m.name);
        console.log("AVAILABLE MODELS:", models);
    } catch (e) {
        console.error("ERROR:");
        console.error(e.message);
    }
}
test();
