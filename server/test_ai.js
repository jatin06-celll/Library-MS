require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// yeh test file hai - Gemini API kaam kar raha hai ya nahi check karne ke liye
async function test() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: 'Hello',
        });
        console.log("SUCCESS:", response.text);
    } catch (e) {
        console.error("ERROR:");
        console.error(e.message);
        if (e.status) console.error("Status:", e.status);
    }
}
test();
