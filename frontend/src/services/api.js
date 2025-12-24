import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (empId, password) => 
    api.post('/auth/login', { empId, password }),
  
  getProfile: () => 
    api.get('/auth/profile'),
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
// Add employee API calls
export const employeeAPI = {
  // Admin/Manager endpoints
  getAllEmployees: () => 
    api.get('/employees'),
  
  getEmployeeById: (empId) => 
    api.get(`/employees/${empId}`),
  
  searchEmployees: (query, department, status) => 
    api.get('/employees/search', { params: { query, department, status } }),
  
  createEmployee: (employeeData) => 
    api.post('/employees', employeeData),
  
  updateEmployee: (empId, employeeData) => 
    api.put(`/employees/${empId}`, employeeData),
  
  deleteEmployee: (empId) => 
    api.delete(`/employees/${empId}`),
  
  // Employee endpoints
  getMyProfile: () => 
    api.get('/employees/profile/me'),
  
  getEmployeeProfile: (empId) => 
    api.get(`/employees/${empId}`),
};

export default api;