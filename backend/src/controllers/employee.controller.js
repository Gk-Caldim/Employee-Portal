const Employee = require('../models/Employee');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all employees (Admin/Manager only)
// @route   GET /api/employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('createdBy', 'empId name')
      .populate('updatedBy', 'empId name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: employees.length,
      employees
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get employee by ID
// @route   GET /api/employees/:id
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findOne({ empId: req.params.id })
      .populate('createdBy', 'empId name')
      .populate('updatedBy', 'empId name');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Check if employee is accessing their own data or if user is admin/manager
    if (req.user.role === 'employee' && req.user.empId !== employee.empId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only view your own data'
      });
    }

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get current employee's data
// @route   GET /api/employees/profile/me
const getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ empId: req.user.empId })
      .populate('createdBy', 'empId name')
      .populate('updatedBy', 'empId name');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found'
      });
    }

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new employee (Admin only)
// @route   POST /api/employees
const createEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if empId already exists
    const existingEmployee = await Employee.findOne({ empId: req.body.empId });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID already exists'
      });
    }

    // Check if email already exists
    const existingEmail = await Employee.findOne({ 
      'personalInfo.email': req.body.personalInfo.email 
    });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Create employee record
    const employeeData = {
      ...req.body,
      empId: req.body.empId.toUpperCase(),
      createdBy: req.user.id
    };

    const employee = await Employee.create(employeeData);

    // Also create a user account for login
    const user = await User.create({
      empId: req.body.empId.toUpperCase(),
      name: `${req.body.personalInfo.firstName} ${req.body.personalInfo.lastName}`,
      password: 'welcome123', // Default password
      role: 'employee'
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      employee,
      user: {
        empId: user.empId,
        name: user.name,
        role: user.role,
        defaultPassword: 'welcome123' // Inform admin about default password
      }
    });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update employee (Admin only)
// @route   PUT /api/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const employee = await Employee.findOne({ empId: req.params.id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Update employee data
    Object.keys(req.body).forEach(key => {
      if (key === 'personalInfo' || key === 'employmentInfo' || key === 'address') {
        Object.keys(req.body[key]).forEach(subKey => {
          employee[key][subKey] = req.body[key][subKey];
        });
      } else if (key !== 'empId') { // Don't allow empId change
        employee[key] = req.body[key];
      }
    });

    employee.updatedBy = req.user.id;
    employee.updatedAt = new Date();

    await employee.save();

    res.json({
      success: true,
      message: 'Employee updated successfully',
      employee
    });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete employee (Admin only)
// @route   DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({ empId: req.params.id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Also delete the user account
    await User.findOneAndDelete({ empId: req.params.id });
    
    await employee.deleteOne();

    res.json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search employees
// @route   GET /api/employees/search
const searchEmployees = async (req, res) => {
  try {
    const { query, department, status } = req.query;
    let searchCriteria = {};

    if (query) {
      searchCriteria.$or = [
        { empId: { $regex: query, $options: 'i' } },
        { 'personalInfo.firstName': { $regex: query, $options: 'i' } },
        { 'personalInfo.lastName': { $regex: query, $options: 'i' } },
        { 'personalInfo.email': { $regex: query, $options: 'i' } }
      ];
    }

    if (department) {
      searchCriteria['employmentInfo.department'] = department;
    }

    if (status) {
      searchCriteria.status = status;
    }

    const employees = await Employee.find(searchCriteria)
      .populate('createdBy', 'empId name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: employees.length,
      employees
    });
  } catch (error) {
    console.error('Search employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  searchEmployees
};