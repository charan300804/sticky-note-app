import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import AuthPage from './pages/AuthPage';
import SharedNoteView from './pages/SharedNoteView';
import { Toaster } from 'react-hot-toast';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="loading-spinner">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="loading-spinner">Loading...</div>;
  if (user) return <Navigate to="/dashboard" />;
  return children;
};

const AppContent = () => (
  <Router>
    <Toaster position="top-right" reverseOrder={false} />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/dashboard"
        element={<PrivateRoute><Dashboard /></PrivateRoute>}
      />
      {/* Both /login and /register point to the unified AuthPage */}
      <Route
        path="/login"
        element={<PublicRoute><AuthPage /></PublicRoute>}
      />
      <Route
        path="/register"
        element={<PublicRoute><AuthPage /></PublicRoute>}
      />
      <Route path="/share/:id" element={<SharedNoteView />} />
    </Routes>
  </Router>
);

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
