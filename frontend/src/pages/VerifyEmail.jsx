import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams, useNavigate } from 'react-router-dom';

export default function VerifyEmail() {
  const { verifyEmail } = useAuth();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      verifyEmail(token).then(ok => {
        if (ok) {
          setMessage('Email verified! Redirecting to login...');
          setTimeout(() => navigate('/login'), 2000);
        } else {
          setError('Verification failed or token expired.');
        }
      });
    }
  }, [token, verifyEmail, navigate]);

  if (!token) return <div className="text-center mt-10 text-red-500">Invalid or missing token.</div>;

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 bg-white rounded shadow text-center">
      {error && <div className="text-red-500 mb-2">{error}</div>}
      {message && <div className="text-green-600 mb-2">{message}</div>}
      {!error && !message && <div>Verifying...</div>}
    </div>
  );
} 