import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
// --- 1. Import ONLY AnimatePresence ---
import { AnimatePresence } from 'framer-motion';

// Import App.css (only once)
import './index.css'; // Using index.css as our single source of truth

// --- Component & Page Imports (only once) ---
import Navbar from './components/Navbar';
import Footer from './components/Footer'; 
import LandingPage from './pages/LandingPage'; 
import LoginForm from './components/LoginForm';
import SignupForm from './pages/SignupForm';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import BookManagement from './pages/BookManagement';
import AuthorManagement from './pages/AuthorManagement';
import PublisherManagement from './pages/PublisherManagement';
import MyBorrowedBooks from './pages/MyBorrowedBooks';
import AdminBorrowedLog from './pages/AdminBorrowedLog';

// --- CONTEXT ---
export const AuthContext = React.createContext(null);

// --- Protected Route Component ---
const ProtectedRoute = ({ element: Element, allowedRoles, auth }) => {
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
    return <h1>403 - Access Denied</h1>;
  }
  return <Element auth={auth} />;
};

// --- AppRoutes Component (handles logic) ---
const AppRoutes = () => {
  const location = useLocation();
  const [auth, setAuth] = useState({ 
    isAuthenticated: false, 
    token: null, 
    user: { role: null, username: null } 
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');
    if (token && role && username) {
      setAuth({ 
        isAuthenticated: true, 
        token, 
        user: { role, username } 
      });
    }
  }, []);

  const login = (token, role, username) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('username', username);
    setAuth({ isAuthenticated: true, token, user: { role, username } });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    setAuth({ isAuthenticated: false, token: null, user: { role: null, username: null } });
    window.location.href = "/"; // Redirect to new Landing Page on logout
  };
  
  const authContextValue = { ...auth, login, logout };

  return (
    <AuthContext.Provider value={authContextValue}>
      <div className="app-container"> 
        <Navbar />
        
        <main className="main-content">
          {/* --- 2. This is the "Stage Manager" --- */}
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              
              {/* --- PUBLIC ROUTES --- */}
              <Route path="/" element={<LandingPage />} /> 
              <Route path="/login" element={<LoginForm login={login} />} />
              <Route path="/signup" element={<SignupForm />} />
              
              {/* --- PROTECTED ROUTES --- */}
              <Route 
                path="/home"
                element={<ProtectedRoute element={Home} auth={authContextValue} />} 
              />
              <Route 
                path="/admin-dashboard" 
                element={<ProtectedRoute element={AdminDashboard} allowedRoles={['admin']} auth={authContextValue} />} 
              />
              <Route 
                path="/admin/books" 
                element={<ProtectedRoute element={BookManagement} allowedRoles={['admin']} auth={authContextValue} />} 
              />
              <Route 
                path="/admin/authors" 
                element={<ProtectedRoute element={AuthorManagement} allowedRoles={['admin']} auth={authContextValue} />} 
              />
              <Route 
                path="/admin/publishers" 
                element={<ProtectedRoute element={PublisherManagement} allowedRoles={['admin']} auth={authContextValue} />} 
              />
              <Route 
                path="/admin/borrowed-log" 
                element={<ProtectedRoute element={AdminBorrowedLog} allowedRoles={['admin']} auth={authContextValue} />} 
              />
              <Route 
                path="/authors" 
                element={<ProtectedRoute element={AuthorManagement} auth={authContextValue} />} 
              />
              <Route 
                path="/publishers" 
                element={<ProtectedRoute element={PublisherManagement} auth={authContextValue} />} 
              />
              <Route 
                path="/my-books" 
                element={<ProtectedRoute element={MyBorrowedBooks} allowedRoles={['user']} auth={authContextValue} />} 
              />
              <Route path="*" element={<h1>404 Not Found</h1>} />

            </Routes>
          </AnimatePresence>
        </main>
        
        <Footer />
      </div>
    </AuthContext.Provider>
  );
};

// --- Main App Component (renders the Router) ---
function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;

