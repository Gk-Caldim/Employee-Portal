const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth.middleware');
const { authorize, canManageEmployees } = require('../middleware/role.middleware');
const {
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  searchEmployees
} = require('../controllers/employee.controller');

// Validation middleware
const validateEmployee = [
  body('empId').notEmpty().withMessage('Employee ID is required'),
  body('personalInfo.firstName').notEmpty().withMessage('First name is required'),
  body('personalInfo.lastName').notEmpty().withMessage('Last name is required'),
  body('personalInfo.dateOfBirth').notEmpty().withMessage('Date of birth is required'),
  body('personalInfo.gender').notEmpty().withMessage('Gender is required'),
  body('personalInfo.email').isEmail().withMessage('Valid email is required'),
  body('personalInfo.phone').notEmpty().withMessage('Phone number is required'),
  body('employmentInfo.designation').notEmpty().withMessage('Designation is required'),
  body('employmentInfo.department').notEmpty().withMessage('Department is required'),
  body('employmentInfo.dateOfJoining').notEmpty().withMessage('Date of joining is required'),
  body('employmentInfo.salary').isNumeric().withMessage('Valid salary is required'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.country').notEmpty().withMessage('Country is required'),
  body('address.pincode').notEmpty().withMessage('Pincode is required')
];

// Apply auth middleware to all routes
router.use(authMiddleware);

// Public routes (for all authenticated users)
router.get('/profile/me', getMyProfile); // Any authenticated user can view their own profile
router.get('/:id', getEmployeeById); // View specific employee (with permission check)

// Admin/Manager only routes
router.get('/', canManageEmployees, getAllEmployees);
router.get('/search', canManageEmployees, searchEmployees);

// Admin only routes
router.post('/', authorize('admin'), validateEmployee, createEmployee);
router.put('/:id', authorize('admin'), validateEmployee, updateEmployee);
router.delete('/:id', authorize('admin'), deleteEmployee);

module.exports = router;