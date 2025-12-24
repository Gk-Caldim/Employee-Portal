// frontend/src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';

const Dashboard = ({ user }) => {
  const [myProfile, setMyProfile] = useState(null);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    departments: []
  });

  useEffect(() => {
    const fetchData = async () => {
    try {
      // Fetch user's own profile
      const profileResponse = await employeeAPI.getMyProfile();
      setMyProfile(profileResponse.data.employee);

      // If admin, fetch stats
      if (user.role === 'admin') {
        const employeesResponse = await employeeAPI.getAllEmployees();
        const employees = employeesResponse.data.employees;
        
        const activeEmployees = employees.filter(emp => emp.status === 'Active').length;
        const departments = [...new Set(employees.map(emp => emp.employmentInfo.department))];
        
        setStats({
          totalEmployees: employees.length,
          activeEmployees,
          departments: departments.slice(0, 5)
        });
      }
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    }
  };
  fetchData();
  }, [user.role]);

  

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white mb-6">
        <h2 className="text-xl font-bold mb-2">Welcome back, {user.name}!</h2>
        <p className="opacity-90">
          {user.role === 'admin' 
            ? 'You have administrator privileges to manage all employee records.'
            : 'You can view your profile and update personal information.'}
        </p>
      </div>

      {/* Stats Cards - Only for Admin */}
      {user.role === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Employees</p>
                <p className="text-2xl font-bold">{stats.totalEmployees}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Employees</p>
                <p className="text-2xl font-bold">{stats.activeEmployees}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Departments</p>
                <p className="text-2xl font-bold">{stats.departments.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/profile"
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:bg-blue-100 transition-colors"
          >
            <div className="flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-medium text-blue-700">View My Profile</span>
            </div>
          </a>

          {user.role === 'admin' && (
            <>
              <a
                href="/employees"
                className="bg-green-50 border border-green-200 rounded-lg p-4 hover:bg-green-100 transition-colors"
              >
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z" />
                  </svg>
                  <span className="font-medium text-green-700">Manage Employees</span>
                </div>
              </a>

              <a
                href="/employees/create"
                className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 hover:bg-yellow-100 transition-colors"
              >
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium text-yellow-700">Add New Employee</span>
                </div>
              </a>
            </>
          )}
        </div>
      </div>

      {/* My Profile Summary */}
      {myProfile && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">My Profile Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center mb-4">
                <div className="bg-blue-100 text-blue-600 rounded-full w-12 h-12 flex items-center justify-center text-lg font-bold mr-4">
                  {myProfile.personalInfo.firstName.charAt(0)}{myProfile.personalInfo.lastName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">
                    {myProfile.personalInfo.firstName} {myProfile.personalInfo.lastName}
                  </h4>
                  <p className="text-sm text-gray-600">{myProfile.empId}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex">
                  <span className="text-gray-500 w-32">Department:</span>
                  <span className="font-medium">{myProfile.employmentInfo.department}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-500 w-32">Designation:</span>
                  <span className="font-medium">{myProfile.employmentInfo.designation}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-500 w-32">Status:</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full
                    ${myProfile.status === 'Active' ? 'bg-green-100 text-green-800' : 
                      myProfile.status === 'Inactive' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'}`}>
                    {myProfile.status}
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Contact Information</h4>
              <div className="space-y-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{myProfile.personalInfo.email}</span>
                </div>
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{myProfile.personalInfo.phone}</span>
                </div>
              </div>
              <div className="mt-4">
                <h5 className="font-medium text-gray-700 mb-1">Address</h5>
                <p className="text-sm text-gray-600">
                  {myProfile.address.street}, {myProfile.address.city}, {myProfile.address.state} {myProfile.address.pincode}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;