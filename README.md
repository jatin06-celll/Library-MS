# Library Management System (LMS)

![App Screenshot](./screenshot.png)

A full-stack Library Management System built with React, Node.js, Express, and PostgreSQL. 

## 🚀 Live Deployment
**Production Link:** [https://libraryy-ms.onrender.com](https://libraryy-ms.onrender.com)

## 🛠️ Technology Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **AI Integration:** `@google/genai`

## 📦 Project Structure
- `/client` - React frontend powered by Vite
- `/server` - Express backend API

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LMS
   ```

2. **Setup Server**
   ```bash
   cd server
   npm install
   # Create a .env file and add your database credentials and API keys
   npm run dev
   ```

3. **Setup Client**
   ```bash
   cd client
   npm install
   npm run dev
   ```

## 📝 Scripts
- `npm run dev` (Client): Starts the Vite development server.
- `npm run dev` (Server): Starts the Express development server with watch mode.
- `npm start` (Server): Starts the production server.

## 📄 License
ISC

## 🚀 Deployment Guide

### Client Deployment
1. Navigate to the `client` directory: `cd client`
2. Run `npm run build` to generate the production build.
3. Deploy the `dist` directory to your static hosting provider (e.g., Vercel, Netlify, or AWS S3).

### Server Deployment
1. Ensure your PostgreSQL database is accessible from your hosting provider.
2. Set up the necessary environment variables (e.g., `DATABASE_URL`, API keys).
3. Deploy the `server` directory to your Node.js hosting environment (e.g., Render, Heroku, AWS EC2).
4. The start script is `npm start` (which runs `node appServer.js`).
