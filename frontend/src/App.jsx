import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import EmployeeList from './components/EmployeeList';
import EmployeeForm from './components/EmployeeForm';
import EmployeeProfile from './components/EmployeeProfile';
import Dashboard from './components/Dashboard';
import { authAPI } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    authAPI.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  useEffect(() => {
    const checkAuth = async () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    
    
    if (!token || !savedUser) {
      setLoading(false);
      return;
    }
    
  try {
    const response = await authAPI.getProfile();
    if (response.data.success) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    } else {
      handleLogout();
    }
  } catch {
    handleLogout();
  }
    setLoading(false);
  }
  checkAuth();
    
  }, []);

  

  const handleLoginSuccess = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  //const handleLogout = () => {
    //authAPI.logout();
   // setIsAuthenticated(false);
   // setUser(null);
 // };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {!isAuthenticated ? (
          <Routes>
            <Route path="/" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        ) : (
          <>
            {/* Navigation */}
            <nav className="bg-white shadow-lg">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                  <div className="flex items-center">
                    <h1 className="text-xl font-semibold text-gray-900">
                      Employee Portal
                    </h1>
                    <div className="ml-10 flex items-baseline space-x-4">
                      <a href="/dashboard" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Dashboard
                      </a>
                      {user?.role === 'admin' && (
                        <a href="/employees" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                          Employees
                        </a>
                      )}
                      <a href={`/profile`} className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        My Profile
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-700">
                      <span className="font-medium">{user.name}</span>
                      <span className="ml-2 px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {user.role}
                      </span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
              <Routes>
                <Route path="/dashboard" element={<Dashboard user={user} />} />
                <Route path="/employees" element={
                  user?.role === 'admin' ? <EmployeeList /> : <Navigate to="/dashboard" />
                } />
                <Route path="/employees/create" element={
                  user?.role === 'admin' ? <EmployeeForm /> : <Navigate to="/dashboard" />
                } />
                <Route path="/employees/edit/:empId" element={
                  user?.role === 'admin' ? <EmployeeForm /> : <Navigate to="/dashboard" />
                } />
                <Route path="/employees/:empId" element={<EmployeeProfile />} />
                <Route path="/profile" element={<EmployeeProfile />} />
                <Route path="/" element={<Navigate to="/dashboard" />} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </main>
          </>
        )}
      </div>
    </Router>
  );
}

export default App;