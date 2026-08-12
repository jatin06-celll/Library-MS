const { Pool } = require('pg');
require('dotenv').config();

// Determine the connection configuration
const poolConfig = process.env.DATABASE_URL 
    ? { 
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false } // Required for hosted databases like Supabase/Render
      }
    : {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
      };

const pool = new Pool({
    ...poolConfig,
    max: 10, // max 10 connections ek saath
    idleTimeoutMillis: 30000, // 30 sec baad idle connection band
    connectionTimeoutMillis: 2000, // 2 sec mein connect nahi hua toh timeout
});

// check karo database connect ho raha hai ya nahi
pool.connect()
    .then(client => {
        console.log('✅ PostgreSQL connected successfully to database:', process.env.DB_NAME);
        client.release();
    })
    .catch(err => {
        console.error('❌ PostgreSQL connection failed:', err.message);
    });

module.exports = pool;
