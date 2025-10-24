// Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/auth.routes.js');
const taskRoutes = require('./routes/tasks.routes.js');

// Initialize the app
const app = express();

// --- Middleware ---
app.use(cors());

// ======================= DEBUGGING BLOCK 1 =======================
app.use((req, res, next) => {
    console.log('--- NEW REQUEST ---');
    console.log('Time:', new Date().toLocaleTimeString());
    console.log('Request URL:', req.originalUrl);
    console.log('Request Method:', req.method);
    console.log('Content-Type Header:', req.get('Content-Type'));
    next();
});
// ===============================================================

app.use(express.json());

// ======================= DEBUGGING BLOCK 2 =======================
app.use((req, res, next) => {
    console.log('--- AFTER JSON PARSING ---');
    console.log('Request Body:', req.body);
    console.log('--------------------------');
    next();
});
// ===============================================================

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Define the port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});