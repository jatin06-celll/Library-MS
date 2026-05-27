const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors({
    origin: function (origin, callback) {
        
        if (!origin) return callback(null, true);
        
        
        const isLocalhost = /^https?:\/\/localhost(:\d+)?$/.test(origin) || /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
        if (isLocalhost) {
            return callback(null, true);
        }

        if (origin === process.env.CORS_ORIGIN) {
            return callback(null, true);
        }
        
        return callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/authors', require('./routes/authorRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/publishers', require('./routes/publisherRoutes'));
app.use('/api/fines', require('./routes/fineRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));


app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'LBM API is running' });
});


app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: system-ui, sans-serif; text-align: center; padding: 50px; background: #0a0a12; color: #f1f5f9; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
            <h1 style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 3rem; margin-bottom: 10px;">📚 Library Management System API</h1>
            <p style="color: #94a3b8; font-size: 1.2rem; margin-bottom: 30px;">The backend API server is running successfully on port 5000.</p>
            <a href="http://localhost:5173" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4); transition: transform 0.2s;">Go to Frontend (http://localhost:5173)</a>
        </div>
    `);
});

app.listen(PORT, () => {
    console.log(`📚 Library Management System API running at http://localhost:${PORT}`);
});
