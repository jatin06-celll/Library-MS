const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');

// yeh system instruction hai jo AI ko sirf library wale questions answer karne dega
const LMS_SYSTEM_INSTRUCTION = `You are an AI assistant built into a Library Management System (LMS). 
Your ONLY purpose is to help users with library-related tasks and questions.

You are allowed to answer questions about:
- Books (summaries, recommendations, details, ISBNs, editions, etc.)
- Authors (biographies, works, etc.)
- Publishers
- Book categories and genres
- Library members and memberships
- Book transactions (issuing, returning, borrowing)
- Fines and penalties
- General library management and operations
- Help with using this Library Management System

You must REFUSE to answer any question that is NOT related to the library or this system. 
If a user asks something off-topic (e.g., coding help, general knowledge, math, personal advice, etc.), 
politely decline and say something like:
"I'm the LMS AI Assistant and I can only help with library-related questions. Please ask me about books, authors, members, transactions, or anything related to your library!"

Always be helpful, concise, and professional for library-related queries.`;

// route handler andar initialize kar rahe hain taaki .env pehle load ho jaye
router.post('/generate', async (req, res) => {
    try {
        const { prompt } = req.body;

        // agar prompt khali hai toh error bhej do
        if (!prompt || !prompt.trim()) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        // check karo ki API key set hai ya nahi .env mein
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in server/.env' });
        }

        // yahan dynamically SDK initialize ho raha hai
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });

        // Gemini Flash model ko call kar rahe hain with system instruction
        const response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            config: {
                systemInstruction: LMS_SYSTEM_INSTRUCTION,
            },
            contents: prompt,
        });

        res.json({ result: response.text });
    } catch (error) {
        console.error("Gemini Error:", error.message || error);
        res.status(500).json({ 
            error: error.message || 'Failed to generate AI response'
        });
    }
});

module.exports = router;
