import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ChurchInfo() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === 'admin';
  
  // Church Info (real API integration)
  const [churchInfo, setChurchInfo] = useState({
    name: '', 
    address: '', 
    phone: '', 
    email: '', 
    website: '', 
    pastor: ''
  });
  const [editChurch, setEditChurch] = useState(false);
  const [churchMsg, setChurchMsg] = useState('');
  const [churchLoading, setChurchLoading] = useState(false);
  const [churchError, setChurchError] = useState('');

  useEffect(() => {
    setChurchLoading(true);
    fetch('/api/church-info', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { 
        setChurchInfo(data || {}); 
        setChurchLoading(false); 
      })
      .catch(() => { 
        setChurchError('Failed to load church info'); 
        setChurchLoading(false); 
      });
  }, [token]);

  const handleChurchUpdate = async (e) => {
    e.preventDefault();
    setChurchMsg(''); 
    setChurchError('');
    setChurchLoading(true);
    const res = await fetch('/api/church-info', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(churchInfo)
    });
    if (res.ok) {
      const updated = await res.json();
      setChurchInfo(updated);
      setEditChurch(false);
      setChurchMsg('Church info updated!');
    } else {
      setChurchError('Update failed');
    }
    setChurchLoading(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Church Information</h1>
        {isAdmin && (
          <button 
            className="btn-primary shadow hover:scale-105 transition-transform" 
            onClick={() => setEditChurch(true)}
          >
            Edit Information
          </button>
        )}
      </div>

      {churchMsg && <div className="text-green-600 mb-2">{churchMsg}</div>}
      {churchError && <div className="text-red-600 mb-2">{churchError}</div>}

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        {churchLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-400">Loading church information...</span>
          </div>
        ) : editChurch && isAdmin ? (
          <form onSubmit={handleChurchUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Church Name
                </label>
                <input 
                  className="input-field w-full" 
                  value={churchInfo.name} 
                  onChange={e => setChurchInfo({ ...churchInfo, name: e.target.value })} 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Pastor
                </label>
                <input 
                  className="input-field w-full" 
                  value={churchInfo.pastor} 
                  onChange={e => setChurchInfo({ ...churchInfo, pastor: e.target.value })} 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone
                </label>
                <input 
                  className="input-field w-full" 
                  value={churchInfo.phone} 
                  onChange={e => setChurchInfo({ ...churchInfo, phone: e.target.value })} 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input 
                  className="input-field w-full" 
                  type="email"
                  value={churchInfo.email} 
                  onChange={e => setChurchInfo({ ...churchInfo, email: e.target.value })} 
                  required 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address
                </label>
                <input 
                  className="input-field w-full" 
                  value={churchInfo.address} 
                  onChange={e => setChurchInfo({ ...churchInfo, address: e.target.value })} 
                  required 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Website
                </label>
                <input 
                  className="input-field w-full" 
                  type="url"
                  value={churchInfo.website} 
                  onChange={e => setChurchInfo({ ...churchInfo, website: e.target.value })} 
                  required 
                />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <button 
                className="btn-primary" 
                type="submit"
                disabled={churchLoading}
              >
                {churchLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                className="btn-secondary" 
                type="button" 
                onClick={() => setEditChurch(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Church Name</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{churchInfo.name || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Pastor</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{churchInfo.pastor || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{churchInfo.phone || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{churchInfo.email || 'Not set'}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Address</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{churchInfo.address || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Website</span>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {churchInfo.website ? (
                      <a 
                        href={churchInfo.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 underline"
                      >
                        {churchInfo.website}
                      </a>
                    ) : (
                      'Not set'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 