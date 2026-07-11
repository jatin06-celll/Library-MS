// backend ka base URL - production mein empty rakho taaki relative path use ho (Docker ke liye)
const API_BASE = import.meta.env.PROD 
    ? '' 
    : (import.meta.env.VITE_API_URL || 'http://localhost:5000');

// yeh main API service hai - saare API calls yahan se hote hain
export async function apiService(url, method = 'GET', body = null) {
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${API_BASE}${url}`, opts);
    const data = await res.json();

    // agar response ok nahi hai toh error throw karo
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}
