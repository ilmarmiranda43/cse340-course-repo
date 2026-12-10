import 'dotenv/config';

import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import router from './src/routes.js';
import session from 'express-session';
import flash from 'connect-flash';

const nodeEnv =
  process.env.NODE_ENV?.toLowerCase() || 'development';

const port = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

if (nodeEnv === 'production') {
  app.set('trust proxy', 1);
}

if (!process.env.SESSION_SECRET) {
  throw new Error(
    'SESSION_SECRET must be configured in the environment.'
  );
}

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Request body configuration
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: nodeEnv === 'production'
  }
}));

// Make authentication information available to all views
app.use((req, res, next) => {

  res.locals.user = req.session?.user || null;

  res.locals.isLoggedIn = Boolean(req.session?.user);

  res.locals.isAdmin =
    req.session?.user?.role_name === 'admin';

  // Authentication debug
  console.log('========== SESSION DEBUG ==========');
  console.log('Route:', req.path);
  console.log('Role Name:', req.session?.user?.role_name);
  console.log('Is Logged In:', res.locals.isLoggedIn);
  console.log('Is Admin:', res.locals.isAdmin);
  console.log('===================================');

  next();
});

// Flash messages
app.use(flash());

app.use((req, res, next) => {
  res.locals.successMessages = req.flash('success');
  res.locals.errorMessages = req.flash('error');
  next();
});

// Application routes
app.use(router);

// 404 - Page Not Found
app.use((req, res, next) => {
  const error = new Error('Page Not Found');
  error.status = 404;
  next(error);
});

// Global error handler
app.use((err, req, res, next) => {

  const status = err.status === 404 ? 404 : 500;

  if (status === 404) {
    console.warn(
      `404 - Route not found: ${req.method} ${req.originalUrl}`
    );
  } else {
    console.error('Internal Server Error:', err.stack);
  }

  res.status(status).render(
    status === 404 ? '404' : '500',
    {
      title: status === 404
        ? 'Page Not Found'
        : 'Internal Server Error'
    }
  );
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Environment: ${nodeEnv}`);
});