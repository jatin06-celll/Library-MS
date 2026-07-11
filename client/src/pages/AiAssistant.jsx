import { useState } from 'react';
import { apiService } from '../services/apiService';

// AI Assistant page - Gemini se library ke baare mein sawaal pooch sakte hain
export default function AiAssistant() {
    const [prompt, setPrompt] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [loading, setLoading] = useState(false);

    // AI ko prompt bhejo aur response lo
    async function handleAskAi() {
        setLoading(true);
        try {
            const data = await apiService('/api/ai/generate', 'POST', { prompt });
            setAiResponse(data.result);
        } catch (error) {
            console.error(error);
            setAiResponse("❌ Error: " + error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="page-title">AI Assistant</h1>

            <div className="ai-chat-container" style={{
                background: 'rgba(17, 24, 39, 0.55)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '24px',
                backdropFilter: 'blur(12px)',
            }}>
                <textarea
                    rows="4"
                    style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        resize: 'vertical',
                        marginBottom: '12px',
                    }}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. Write a summary for the book '1984'"
                />
                <button
                    className="btn btn-primary"
                    onClick={handleAskAi}
                    disabled={loading || !prompt.trim()}
                >
                    {loading ? 'Thinking...' : 'Ask AI'}
                </button>

                {aiResponse && (
                    <div style={{
                        marginTop: '20px',
                        padding: '16px',
                        background: 'rgba(212, 160, 83, 0.06)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-secondary)',
                        lineHeight: '1.7',
                        whiteSpace: 'pre-wrap',
                    }}>
                        {aiResponse}
                    </div>
                )}
            </div>
        </div>
    );
}
