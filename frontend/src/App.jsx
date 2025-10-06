import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext';
import { Navigate } from 'react-router-dom';

import Dashboard from './components/Dashboard'
import UserAccounts from './components/UserAccounts/UserAccounts'
import ChurchInfo from './components/ChurchInfo/ChurchInfo'
import Membership from './components/Membership/Membership'
import Finance from './components/Finance/Finance'
import Events from './components/Events/Events'
import Communication from './components/Communication/Communication'
import Pastoral from './components/Pastoral/Pastoral'
import Reports from './components/Reports/Reports'
import LiveStream from './components/LiveStream/LiveStream'
import OnlineGiving from './components/OnlineGiving/OnlineGiving'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyEmail from './pages/VerifyEmail'
import Settings from './pages/Settings'
import ThemeToggle from './components/ThemeToggle'
import ProtectedRoute from './components/ProtectedRoute'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import ChangePassword from './pages/ChangePassword';

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function App() {
  const [activeModule, setActiveModule] = useState('dashboard')
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
              
              {/* Main application routes with sidebar and top navigation */}
              <Route element={<MainLayout activeModule={activeModule} setActiveModule={setActiveModule} currentTime={`${currentTime.toLocaleDateString()} ${currentTime.toLocaleTimeString()}`} />}>
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/membership" element={<ProtectedRoute><Membership /></ProtectedRoute>} />
                <Route path="/finance" element={<ProtectedRoute><Finance /></ProtectedRoute>} />
                <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
                <Route path="/communication" element={<ProtectedRoute><Communication /></ProtectedRoute>} />
                <Route path="/pastoral" element={<ProtectedRoute><Pastoral /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute><AdminRoute><Reports /></AdminRoute></ProtectedRoute>} />
                <Route path="/user-accounts" element={<ProtectedRoute><AdminRoute><UserAccounts /></AdminRoute></ProtectedRoute>} />
                <Route path="/church-info" element={<ProtectedRoute><ChurchInfo /></ProtectedRoute>} />
                <Route path="/livestream" element={<ProtectedRoute><LiveStream /></ProtectedRoute>} />
                <Route path="/giving" element={<ProtectedRoute><OnlineGiving /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              </Route>
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
