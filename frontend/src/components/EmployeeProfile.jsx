import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';

const EmployeeProfile = () => {
  const { empId } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        setLoading(true);
        const endpoint = empId ? 
          employeeAPI.getEmployeeById(empId) : 
          employeeAPI.getMyProfile();
        
        const response = await endpoint;
        setEmployee(response.data.employee);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch employee data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [empId]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Employee Profile</h1>
        <div className="space-x-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
          {employee && (
            <button
              onClick={() => navigate(`/employees/edit/${employee.empId}`)}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {employee && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 p-6 text-white">
            <div className="flex items-center">
              <div className="bg-white text-blue-600 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mr-4">
                {employee.personalInfo.firstName.charAt(0)}{employee.personalInfo.lastName.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {employee.personalInfo.firstName} {employee.personalInfo.lastName}
                </h2>
                <p className="text-blue-100">{employee.empId} • {employee.employmentInfo.designation}</p>
                <div className="flex items-center mt-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold
                    ${employee.status === 'Active' ? 'bg-green-500' : 
                      employee.status === 'Inactive' ? 'bg-red-500' :
                      'bg-yellow-500'}`}>
                    {employee.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
                  Personal Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Date of Birth</label>
                    <p className="font-medium">{formatDate(employee.personalInfo.dateOfBirth)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Gender</label>
                    <p className="font-medium">{employee.personalInfo.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="font-medium">{employee.personalInfo.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Phone</label>
                    <p className="font-medium">{employee.personalInfo.phone}</p>
                  </div>
                </div>
              </div>

              {/* Employment Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
                  Employment Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Department</label>
                    <p className="font-medium">{employee.employmentInfo.department}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Date of Joining</label>
                    <p className="font-medium">{formatDate(employee.employmentInfo.dateOfJoining)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Employment Type</label>
                    <p className="font-medium">{employee.employmentInfo.employmentType}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Salary</label>
                    <p className="font-medium">{formatCurrency(employee.employmentInfo.salary)}</p>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
                  Address Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500">Street</label>
                    <p className="font-medium">{employee.address.street}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">City</label>
                    <p className="font-medium">{employee.address.city}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">State</label>
                    <p className="font-medium">{employee.address.state}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Country</label>
                    <p className="font-medium">{employee.address.country}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Pincode</label>
                    <p className="font-medium">{employee.address.pincode}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Information */}
            <div className="mt-6 pt-6 border-t">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                System Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="text-gray-500">Created By</label>
                  <p className="font-medium">
                    {employee.createdBy?.name || 'System'}
                  </p>
                </div>
                <div>
                  <label className="text-gray-500">Created At</label>
                  <p className="font-medium">{formatDate(employee.createdAt)}</p>
                </div>
                <div>
                  <label className="text-gray-500">Last Updated</label>
                  <p className="font-medium">{formatDate(employee.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeProfile;