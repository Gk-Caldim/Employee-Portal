const User = require('../models/User');
const Employee = require('../models/Employee');
const bcrypt = require('bcryptjs');

const createDummyData = async () => {
  try {
    // Check if users exist
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('Creating dummy users and employee records...');
      
      // Create users with hashed passwords
      const dummyUsers = [
        { empId: 'EMP001', name: 'Admin User', password: 'password123', role: 'admin' },
        { empId: 'EMP002', name: 'John Employee', password: 'password123', role: 'employee' },
        { empId: 'EMP003', name: 'Manager User', password: 'password123', role: 'manager' },
        { empId: 'EMP004', name: 'Jane Smith', password: 'password123', role: 'employee' },
        { empId: 'EMP005', name: 'Bob Johnson', password: 'password123', role: 'employee' },
      ];
      
      // Hash passwords properly
      const hashedUsers = await Promise.all(
        dummyUsers.map(async (user) => {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(user.password, salt);
          return {
            ...user,
            password: hashedPassword
          };
        })
      );
      
      // Insert users
      const createdUsers = await User.insertMany(hashedUsers);
      console.log(`${createdUsers.length} dummy users created successfully`);
      
      // Map user IDs for employee creation
      const userMap = {};
      createdUsers.forEach(user => {
        userMap[user.empId] = user._id;
      });
      
      // Create employee records for ALL users
      const employeeRecords = [
        {
          empId: 'EMP001',
          personalInfo: {
            firstName: 'Admin',
            lastName: 'User',
            dateOfBirth: new Date('1990-01-01'),
            gender: 'Male',
            email: 'admin@company.com',
            phone: '9876543210'
          },
          employmentInfo: {
            designation: 'System Administrator',
            department: 'IT',
            dateOfJoining: new Date('2020-01-01'),
            salary: 75000,
            employmentType: 'Full-time'
          },
          address: {
            street: '123 Admin St',
            city: 'Tech City',
            state: 'California',
            country: 'USA',
            pincode: '12345'
          },
          status: 'Active',
          createdBy: userMap['EMP001']
        },
        {
          empId: 'EMP002',
          personalInfo: {
            firstName: 'John',
            lastName: 'Employee',
            dateOfBirth: new Date('1992-05-15'),
            gender: 'Male',
            email: 'john@company.com',
            phone: '9876543211'
          },
          employmentInfo: {
            designation: 'Software Developer',
            department: 'Engineering',
            dateOfJoining: new Date('2021-03-15'),
            salary: 60000,
            employmentType: 'Full-time'
          },
          address: {
            street: '456 Developer Ave',
            city: 'Tech City',
            state: 'California',
            country: 'USA',
            pincode: '12346'
          },
          status: 'Active',
          createdBy: userMap['EMP001']
        },
        {
          empId: 'EMP003',
          personalInfo: {
            firstName: 'Manager',
            lastName: 'User',
            dateOfBirth: new Date('1988-08-20'),
            gender: 'Male',
            email: 'manager@company.com',
            phone: '9876543212'
          },
          employmentInfo: {
            designation: 'Project Manager',
            department: 'Management',
            dateOfJoining: new Date('2019-06-10'),
            salary: 85000,
            employmentType: 'Full-time'
          },
          address: {
            street: '789 Manager Rd',
            city: 'Tech City',
            state: 'California',
            country: 'USA',
            pincode: '12347'
          },
          status: 'Active',
          createdBy: userMap['EMP001']
        },
        {
          empId: 'EMP004',
          personalInfo: {
            firstName: 'Jane',
            lastName: 'Smith',
            dateOfBirth: new Date('1993-11-30'),
            gender: 'Female',
            email: 'jane@company.com',
            phone: '9876543213'
          },
          employmentInfo: {
            designation: 'HR Executive',
            department: 'Human Resources',
            dateOfJoining: new Date('2022-01-15'),
            salary: 55000,
            employmentType: 'Full-time'
          },
          address: {
            street: '101 HR Street',
            city: 'Tech City',
            state: 'California',
            country: 'USA',
            pincode: '12348'
          },
          status: 'Active',
          createdBy: userMap['EMP001']
        },
        {
          empId: 'EMP005',
          personalInfo: {
            firstName: 'Bob',
            lastName: 'Johnson',
            dateOfBirth: new Date('1991-03-25'),
            gender: 'Male',
            email: 'bob@company.com',
            phone: '9876543214'
          },
          employmentInfo: {
            designation: 'QA Engineer',
            department: 'Quality Assurance',
            dateOfJoining: new Date('2021-08-20'),
            salary: 58000,
            employmentType: 'Full-time'
          },
          address: {
            street: '202 QA Lane',
            city: 'Tech City',
            state: 'California',
            country: 'USA',
            pincode: '12349'
          },
          status: 'Active',
          createdBy: userMap['EMP001']
        }
      ];
      
      // Insert employee records
      const createdEmployees = await Employee.insertMany(employeeRecords);
      console.log(`${createdEmployees.length} dummy employee records created successfully`);
      
      // Return summary
      console.log('Dummy data creation completed successfully!');
      console.log('Available login credentials:');
      console.log('------------------------------');
      dummyUsers.forEach(user => {
        console.log(`EMP ID: ${user.empId}, Password: password123, Role: ${user.role}`);
      });
      console.log('------------------------------');
      
      return {
        users: createdUsers.length,
        employees: createdEmployees.length
      };
    } else {
      console.log('Users already exist, skipping dummy data creation');
      return null;
    }
  } catch (error) {
    console.error('Error creating dummy data:', error);
    // Don't throw error, just log it
    console.log('Continuing without dummy data...');
  }
};

module.exports = createDummyData;