const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { login, getProfile } = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', [
  body('empId', 'Employee ID is required').notEmpty(),
  body('password', 'Password is required').notEmpty()
], login);

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authMiddleware, getProfile);

module.exports = router;