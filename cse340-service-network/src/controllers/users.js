import bcrypt from 'bcrypt';

import {
    createUser,
    authenticateUser,
    getUsers
} from '../models/users.js';

import {
    getVolunteerProjects
} from '../models/volunteering.js';

// Display registration page
const showUserRegistrationForm = (req, res) => {
    res.render('register', {
        title: 'Register'
    });
};

// Process user registration
const processUserRegistrationForm = async (req, res) => {
    const name = String(req.body.name ?? '').trim();
    const email = String(req.body.email ?? '')
        .trim()
        .toLowerCase();

    const password = String(req.body.password ?? '');

    if (
        !name ||
        name.length > 100 ||
        email.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        password.length < 6 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        req.flash('error', 'Please enter valid registration details.');
        return res.redirect('/register');
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        await createUser(name, email, passwordHash);

        req.flash(
            'success',
            'Registration successful! Please log in.'
        );

        return res.redirect('/login');

    } catch (error) {
        if (error.code === '23505') {
            req.flash('error', 'This email is already registered.');
        } else {
            console.error('Registration error:', error);

            req.flash(
                'error',
                'Unable to register. Please try again.'
            );
        }

        return res.redirect('/register');
    }
};

// Display login page
const showLoginForm = (req, res) => {
    res.render('login', {
        title: 'Login'
    });
};

// Process login
const processLoginForm = async (req, res, next) => {
    const email = String(req.body.email ?? '')
        .trim()
        .toLowerCase();

    const password = String(req.body.password ?? '');

    if (!email || !password ||
        Buffer.byteLength(password, 'utf8') > 72) {
        req.flash('error', 'Invalid email or password.');
        return res.redirect('/login');
    }

    try {
        const user = await authenticateUser(email, password);

        if (!user) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        // Regenerate the session after authentication
        req.session.regenerate((error) => {
            if (error) {
                return next(error);
            }

            req.session.user = user;

            req.flash('success', 'Login successful!');

            req.session.save((error) => {
                if (error) {
                    return next(error);
                }

                return res.redirect('/dashboard');
            });
        });

    } catch (error) {
        console.error('Login error:', error);

        req.flash(
            'error',
            'An error occurred during login.'
        );

        return res.redirect('/login');
    }
};

// Process logout
const processLogout = (req, res, next) => {
    req.session.regenerate((error) => {
        if (error) {
            return next(error);
        }

        req.flash('success', 'Logout successful!');

        req.session.save((error) => {
            if (error) {
                return next(error);
            }

            return res.redirect('/login');
        });
    });
};

// Authentication middleware
const requireLogin = (req, res, next) => {
    if (!req.session?.user) {
        req.flash(
            'error',
            'You must be logged in to access this page.'
        );

        return res.redirect('/login');
    }

    next();
};

// Authorization middleware factory
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session?.user) {
            req.flash('error', 'Please log in first.');

            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash(
                'error',
                'You do not have permission to access this page.'
            );

            return res.redirect('/dashboard');
        }

        next();
    };
};

// Display the user's dashboard
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        const volunteerProjects = await getVolunteerProjects(
            user.user_id
        );

        res.render('dashboard', {
            title: 'Dashboard',
            name: user.name,
            email: user.email,
            role: user.role_name,
            user,
            volunteerProjects
        });

    } catch (error) {
        next(error);
    }
};

// Display all registered users
const showUsers = async (req, res, next) => {
    try {
        const users = await getUsers();

        res.render('users', {
            title: 'Registered Users',
            users
        });

    } catch (error) {
        next(error);
    }
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
};