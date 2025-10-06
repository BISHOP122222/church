import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login, loading, mustChangePassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.success) {
      if (res.mustChangePassword) {
        navigate('/change-password');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(res.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-primary-100 via-white to-primary-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
      <div className="w-full max-w-md px-4 flex justify-center">
        <form onSubmit={handleSubmit} className="w-full bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 flex flex-col items-center">
        {/* Logo or System Name */}
        <div className="mb-6 flex flex-col items-center">
          <span className="text-4xl font-extrabold text-primary-700 dark:text-primary-200 tracking-tight mb-1">St Peter's Church</span>
          <span className="text-lg text-primary-400 dark:text-primary-300 font-medium">Of Uganda</span>
        </div>
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white text-center">Sign in to your account</h2>
        {error && <div className="text-red-500 mb-2 w-full text-center">{error}</div>}
        <div className="w-full mb-3 relative">
          <span className="absolute left-3 top-2.5 text-primary-400">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/><path d="M12 14c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4Z"/></svg>
          </span>
          <input
            className="input-field pl-10"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div className="w-full mb-4 relative">
          <span className="absolute left-3 top-2.5 text-primary-400">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M6 10V8a6 6 0 1 1 12 0v2"/><rect width="16" height="10" x="4" y="10" rx="2"/></svg>
          </span>
          <input
            className="input-field pl-10"
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="w-full flex items-center justify-between mb-6">
          <div></div>
          <a href="/forgot-password" className="text-sm text-primary-500 hover:underline">Forgot password?</a>
        </div>
                 <button className="btn-primary w-full text-lg py-2.5 mb-2" type="submit" disabled={loading}>
           {loading ? 'Logging in...' : 'Login'}
         </button>
       </form>
       </div>
     </div>
   );
} 