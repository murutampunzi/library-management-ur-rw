require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

// Local modules
const { initDb, closeDb } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

// Routes
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const categoryRoutes = require('./routes/categories');
const authorRoutes = require('./routes/authors');
const publisherRoutes = require('./routes/publishers');
const memberRoutes = require('./routes/members');
const borrowingRoutes = require('./routes/borrowings');
const returnRoutes = require('./routes/returns');
const reservationRoutes = require('./routes/reservations');
const fineRoutes = require('./routes/fines');
const paymentRoutes = require('./routes/payments');
const notificationRoutes = require('./routes/notifications');
const reportRoutes = require('./routes/reports');
const settingsRoutes = require('./routes/settings');
const staffRoutes = require('./routes/staff');
const roleRoutes = require('./routes/roles');
const auditLogRoutes = require('./routes/auditLogs');
const inventoryRoutes = require('./routes/inventory');
const announcementRoutes = require('./routes/announcements');
const dashboardRoutes = require('./routes/dashboard');
const profileRoutes = require('./routes/profile');
const shelfRoutes = require('./routes/shelves');
const copyRoutes = require('./routes/copies');

const app = express();

app.set('trust proxy', 1);

// Security Middleware
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'ALMS API is running', timestamp: new Date().toISOString() });
});

const API_PREFIX = '/api';
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/books`, bookRoutes);
app.use(`${API_PREFIX}/categories`, categoryRoutes);
app.use(`${API_PREFIX}/authors`, authorRoutes);
app.use(`${API_PREFIX}/publishers`, publisherRoutes);
app.use(`${API_PREFIX}/members`, memberRoutes);
app.use(`${API_PREFIX}/borrowings`, borrowingRoutes);
app.use(`${API_PREFIX}/returns`, returnRoutes);
app.use(`${API_PREFIX}/reservations`, reservationRoutes);
app.use(`${API_PREFIX}/fines`, fineRoutes);
app.use(`${API_PREFIX}/payments`, paymentRoutes);
app.use(`${API_PREFIX}/notifications`, notificationRoutes);
app.use(`${API_PREFIX}/reports`, reportRoutes);
app.use(`${API_PREFIX}/settings`, settingsRoutes);
app.use(`${API_PREFIX}/staff`, staffRoutes);
app.use(`${API_PREFIX}/roles`, roleRoutes);
app.use(`${API_PREFIX}/audit-logs`, auditLogRoutes);
app.use(`${API_PREFIX}/inventory`, inventoryRoutes);
app.use(`${API_PREFIX}/announcements`, announcementRoutes);
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);
app.use(`${API_PREFIX}/profile`, profileRoutes);
app.use(`${API_PREFIX}/shelves`, shelfRoutes);
app.use(`${API_PREFIX}/copies`, copyRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = parseInt(process.env.PORT, 10) || 5000;

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log('================================================');
      console.log('  ALMS Server running on port ' + PORT);
      console.log('  Environment: ' + (process.env.NODE_ENV || 'development'));
      console.log('  http://localhost:' + PORT);
      console.log('================================================');
    });
  } catch (err) {
    console.error('Failed to start server: ' + err.message);
    process.exit(1);
  }
}

start();

module.exports = app;
