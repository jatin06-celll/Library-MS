const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup - localhost se aane wali requests allow kar rahe hain
app.use(cors({
    origin: function (origin, callback) {
        // agar origin nahi hai (jaise postman se request aaye) toh allow karo
        if (!origin) return callback(null, true);
        
        // localhost aur 127.0.0.1 dono allow hain chahe koi bhi port ho
        const isLocalhost = /^https?:\/\/localhost(:\d+)?$/.test(origin) || /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
        if (isLocalhost) {
            return callback(null, true);
        }

        // .env mein jo origin set hai woh bhi allow hoga
        if (origin === process.env.CORS_ORIGIN) {
            return callback(null, true);
        }
        
        return callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// saari API routes yahan register ho rahi hain
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/authors', require('./routes/authorRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/publishers', require('./routes/publisherRoutes'));
app.use('/api/fines', require('./routes/fineRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/ai', aiRoutes);

// health check route - server chal raha hai ya nahi check karne ke liye
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'LBM API is running' });
});

// fallback route - agar koi aur route match na ho toh React app serve karo
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// server start ho raha hai yahan pe
app.listen(PORT, () => {
    console.log(`🏛️ Library Management System API running at http://localhost:${PORT}`);
});
