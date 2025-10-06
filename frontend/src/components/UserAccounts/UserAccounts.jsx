import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function UserAccounts() {
  const { token } = useAuth();
  
  // User Accounts Management (professional UI)
  const [users, setUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'member', branch: '', empNumber: '', department: '', phone: '', contact_name: '', contact_phone: '' });
  const [userMessage, setUserMessage] = useState('');
  const [userError, setUserError] = useState('');
  const [userLoading, setUserLoading] = useState(false);
  const [newUserPassword, setNewUserPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Fetch users
  useEffect(() => {
    fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setUsers(data || []));
  }, [token, userMessage]);

  // Add user
  const handleAddUser = async (e) => {
    e.preventDefault();
    setUserError(''); setUserMessage(''); setUserLoading(true);
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newUser)
    });
    if (res.ok) {
      const data = await res.json();
      setUserMessage('User added!');
      setShowAddUser(false);
      setNewUser({ name: '', email: '', password: '', role: 'member', branch: '', empNumber: '', department: '', phone: '', contact_name: '', contact_phone: '' });
      setNewUserPassword(data.password);
      setShowPasswordModal(true);
    } else {
      const data = await res.json();
      setUserError(data.error || 'Failed to add user');
    }
    setUserLoading(false);
  };

  // Remove user (demo only, not implemented)
  const handleRemoveUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
    setUserMessage('User removed (demo only)');
  };

  const roleBadge = (role) => (
    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
      {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Unknown'}
    </span>
  );

  // Password generator for Add User modal
  function generatePassword(length = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$';
    let pwd = '';
    for (let i = 0; i < length; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Accounts Management</h1>
        <button 
          className="btn-primary shadow hover:scale-105 transition-transform" 
          onClick={() => setShowAddUser(true)}
        >
          + Add User
        </button>
      </div>

      {userMessage && <div className="text-green-600 mb-2">{userMessage}</div>}
      {userError && <div className="text-red-600 mb-2">{userError}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-xl shadow divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold uppercase">
                    {u.name ? u.name.split(' ').map(n => n[0]).join('').slice(0,2) : '?'}
                  </span>
                  <span className="font-medium text-gray-900">{u.name}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{u.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">{roleBadge(u.role)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <button 
                    className="text-red-600 hover:text-red-800 font-semibold transition" 
                    onClick={() => handleRemoveUser(u.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-xl w-full max-w-md relative animate-fadeIn">
            <button 
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-2xl" 
              onClick={() => setShowAddUser(false)}
            >
              &times;
            </button>
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Add New User</h3>
            <form onSubmit={handleAddUser} className="space-y-4">
              <input 
                className="input-field w-full" 
                placeholder="Full Name" 
                value={newUser.name} 
                onChange={e => setNewUser({ ...newUser, name: e.target.value })} 
                required 
              />
              <input 
                className="input-field w-full" 
                placeholder="Email" 
                value={newUser.email} 
                onChange={e => setNewUser({ ...newUser, email: e.target.value })} 
                required 
              />
              <input className="input-field w-full" placeholder="Phone" value={newUser.phone} onChange={e => setNewUser({ ...newUser, phone: e.target.value })} />
              <input className="input-field w-full" placeholder="Branch" value={newUser.branch} onChange={e => setNewUser({ ...newUser, branch: e.target.value })} />
              <input className="input-field w-full" placeholder="Employee Number" value={newUser.empNumber} onChange={e => setNewUser({ ...newUser, empNumber: e.target.value })} />
              <input className="input-field w-full" placeholder="Department" value={newUser.department} onChange={e => setNewUser({ ...newUser, department: e.target.value })} />
              <input className="input-field w-full" placeholder="Contact Person Name" value={newUser.contact_name} onChange={e => setNewUser({ ...newUser, contact_name: e.target.value })} />
              <input className="input-field w-full" placeholder="Contact Person Phone" value={newUser.contact_phone} onChange={e => setNewUser({ ...newUser, contact_phone: e.target.value })} />
              <div>
                <div className="flex gap-2 items-center">
                  <input 
                    className="input-field w-full" 
                    placeholder="Default Password" 
                    type="text" 
                    value={newUser.password} 
                    onChange={e => setNewUser({ ...newUser, password: e.target.value })} 
                    required 
                  />
                  <button 
                    type="button" 
                    className="btn-secondary px-3 py-2" 
                    title="Generate Password" 
                    onClick={() => setNewUser({ ...newUser, password: generatePassword() })}
                  >
                    Generate
                  </button>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  This will be the user's initial password. They can change it after logging in.
                </div>
              </div>
              <select 
                className="input-field w-full" 
                value={newUser.role} 
                onChange={e => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <div className="flex gap-2 mt-4">
                <button 
                  className="btn-primary flex-1" 
                  type="submit" 
                  disabled={userLoading}
                >
                  {userLoading ? 'Adding...' : 'Add User'}
                </button>
                <button 
                  className="btn-secondary flex-1" 
                  type="button" 
                  onClick={() => setShowAddUser(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Show password modal after user creation */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-xl w-full max-w-md relative animate-fadeIn">
            <button className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setShowPasswordModal(false)}>&times;</button>
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">User Created</h3>
            <div className="mb-4">Share this password with the user. They will be required to change it on first login.</div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center text-lg font-mono select-all">
              {newUserPassword}
            </div>
            <button className="btn-primary mt-6 w-full" onClick={() => setShowPasswordModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
} 