# Gemini API Integration & Troubleshooting Documentation

This document explains the code and steps we took to successfully integrate the Google Gemini API into the Library Management System. We faced several authentication and model availability errors, which we solved using two test scripts (`test_ai.js` and `list_models.js`) before finalizing our production route (`aiRoutes.js`).

---

## 1. `test_ai.js` (Authentication & Quota Testing)

**Purpose:** 
We created this temporary script to test if the API key in the `.env` file was actually valid. We were getting a `401 UNAUTHENTICATED` error in the React app, so we needed a completely isolated script to test the connection.

**The Code:**
```javascript
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function test() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: 'Hello',
        });
        console.log("SUCCESS:", response.text);
    } catch (e) {
        console.error("ERROR:", e.message);
    }
}
test();
```

**What we learned from this script:**
When we ran this, it did *not* throw a 401 Unauthenticated error. Instead, it threw a `429 RESOURCE_EXHAUSTED` (Quota Exceeded) error. 
This proved that the API key (which started with `AQ.`) was **100% valid and authenticating correctly**. The 401 error in the app was simply because the backend server hadn't been restarted after the `.env` file was updated.

---

## 2. `list_models.js` (Finding the Right Model)

**Purpose:** 
After fixing the authentication, we encountered a `404 NOT_FOUND` error for `gemini-1.5-flash` and a `Limit: 0` error for `gemini-2.0-flash`. Google restricts which models are available on the free tier based on regions and account types. We wrote this script to ask Google exactly which models your specific API key was allowed to use.

**The Code:**
```javascript
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function test() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
        // Make a direct HTTP request to the Google API to list all available models
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY.trim()}`);
        const data = await response.json();
        
        // Extract just the names of the models and print them
        const models = data.models.map(m => m.name);
        console.log("AVAILABLE MODELS:", models);
    } catch (e) {
        console.error("ERROR:", e.message);
    }
}
test();
```

**What we learned from this script:**
The output showed a list of models, but notably, `gemini-1.5-flash` was completely missing from the list. However, generic alias models like `gemini-flash-latest` were available. This told us exactly which string to use in our production code.

---

## 3. `aiRoutes.js` (The Final Production Code)

**Purpose:** 
This is the actual Express.js route that the React frontend calls when you click "Ask AI". It receives the user's prompt, securely attaches your hidden API key, sends the request to Google, and returns the AI's answer.

**The Code:**
```javascript
const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');

router.post('/generate', async (req, res) => {
    try {
        const { prompt } = req.body;

        // 1. Validate that the user actually typed something
        if (!prompt || !prompt.trim()) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        // 2. Validate that the server has an API key loaded
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in server/.env' });
        }

        // 3. Initialize SDK inside the route
        // We use .trim() to ensure no hidden spaces or newlines from the .env file break the authentication header
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });

        // 4. Call the AI Model
        // We use 'gemini-flash-latest' because our list_models.js script proved this alias is available and has quota for your account
        const response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: prompt,
        });

        // 5. Send the text response back to the React frontend
        res.json({ result: response.text });
    } catch (error) {
        console.error("Gemini Error:", error.message || error);
        res.status(500).json({ 
            error: error.message || 'Failed to generate AI response'
        });
    }
});

module.exports = router;
```

**Key Architectural Decisions Made Here:**
1. **Dynamic Initialization:** We moved `new GoogleGenAI(...)` *inside* the route handler. If it sits at the top of the file, it might try to read `process.env` before the `.env` file is fully loaded into memory.
2. **The `.trim()` Method:** `.env` files notoriously add hidden carriage return characters (`\r`) at the end of lines on Windows machines. If the API key is passed with a hidden `\r`, Google throws an `UNAUTHENTICATED` error. `.trim()` strips these out.
3. **Model Alias:** Instead of hardcoding `gemini-2.0-flash` (which had a quota limit of 0 for your account), we used `gemini-flash-latest` which automatically routes to the best available model that your key is authorized to use.
