# How to Integrate Gemini AI into LBM (Step-by-Step Guide)

Here are the exact steps you can follow to integrate the Gemini AI API into your Library Management System. 

> [!CAUTION]
> **Security Best Practice:** Never put your Gemini API key directly in your React frontend code. If you do, anyone visiting your site can steal your key. Always call Gemini from your Node.js backend.

---

### Step 1: Get Your API Key
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Click **"Get API key"** and create a new key.
4. Copy the key.

---

### Step 2: Configure the Backend (Node.js)

1. **Navigate to your server folder and install the official SDK:**
   Open a terminal, go to your `server` directory, and run:
   ```bash
   cd server
   npm install @google/genai
   ```

2. **Add the API Key to your environment variables:**
   Open `server/.env` and add:
   ```env
   GEMINI_API_KEY=your_copied_api_key_here
   ```

3. **Create a new route for AI requests:**
   Create a new file at `server/routes/aiRoutes.js`:
   ```javascript
   const express = require('express');
   const router = express.Router();
   const { GoogleGenAI } = require('@google/genai');

   // Initialize the SDK (it automatically picks up process.env.GEMINI_API_KEY)
   const ai = new GoogleGenAI();

   router.post('/generate', async (req, res) => {
       try {
           const { prompt } = req.body;
           
           // Call the Gemini 2.5 Flash model
           const response = await ai.models.generateContent({
               model: 'gemini-2.5-flash',
               contents: prompt,
           });

           res.json({ result: response.text });
       } catch (error) {
           console.error("Gemini Error:", error);
           res.status(500).json({ error: 'Failed to generate AI response' });
       }
   });

   module.exports = router;
   ```

4. **Connect the new route to your server:**
   Open `server/appServer.js` and add the following lines where your other routes are defined:
   ```javascript
   // Add this near your other requires
   const aiRoutes = require('./routes/aiRoutes');

   // Add this near your other app.use statements
   app.use('/api/ai', aiRoutes);
   ```

---

### Step 3: Call the AI from the Frontend (React)

Now that your backend is ready, you can call it from any React component (like your Dashboard or Book Management page).

1. **Example function to call the AI:**
   Inside any of your `.jsx` files in `client/src/pages/`, you can use your existing `apiService`:

   ```javascript
   import { useState } from 'react';
   import { apiService } from '../services/apiService';

   export default function AiFeatureComponent() {
       const [prompt, setPrompt] = useState('');
       const [aiResponse, setAiResponse] = useState('');
       const [loading, setLoading] = useState(false);

       async function handleAskAi() {
           setLoading(true);
           try {
               // Call your custom backend endpoint
               const data = await apiService('/api/ai/generate', 'POST', { prompt });
               setAiResponse(data.result);
           } catch (error) {
               console.error(error);
               setAiResponse("Error fetching AI response.");
           } finally {
               setLoading(false);
           }
       }

       return (
           <div className="p-4 bg-gray-800 rounded-lg text-white">
               <h3>Ask the AI Librarian</h3>
               <textarea 
                   className="w-full p-2 bg-gray-700 text-white rounded mb-2"
                   value={prompt} 
                   onChange={(e) => setPrompt(e.target.value)} 
                   placeholder="e.g. Write a summary for the book '1984'"
               />
               <button 
                   className="btn btn-primary" 
                   onClick={handleAskAi}
                   disabled={loading}
               >
                   {loading ? 'Thinking...' : 'Ask AI'}
               </button>
               
               {aiResponse && (
                   <div className="mt-4 p-3 bg-gray-900 rounded">
                       <p>{aiResponse}</p>
                   </div>
               )}
           </div>
       );
   }
   ```

### 💡 Pro Tip: Structured Output
If you want Gemini to return data (like JSON for auto-filling a book form) instead of plain text, you can update your backend to use `responseMimeType: "application/json"` in the `generateContent` configuration.
