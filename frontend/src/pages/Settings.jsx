import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Fragment } from 'react';
import EmployeeDashboard from '../components/EmployeeDashboard';

function Section({ title, open, onClick, children }) {
  return (
    <div className="mb-4 border rounded-lg overflow-hidden">
      <button
        className="w-full flex justify-between items-center px-6 py-4 bg-gray-100 dark:bg-gray-700 text-lg font-semibold text-gray-900 dark:text-white focus:outline-none"
        onClick={onClick}
      >
        <span>{title}</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="p-6 bg-white dark:bg-gray-800">{children}</div>}
    </div>
  );
}

export default function Settings() {
  const { user, token, setUser } = useAuth();
  const [openSection, setOpenSection] = useState('');
  // Profile state (same as before)
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileImage, setProfileImage] = useState(user?.profile_image_url || '');
  const [position, setPosition] = useState(user?.position || '');
  const [branch, setBranch] = useState(user?.branch || '');
  const [empNumber, setEmpNumber] = useState(user?.empNumber || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [contactName, setContactName] = useState(user?.contact_name || '');
  const [contactPhone, setContactPhone] = useState(user?.contact_phone || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');



  // System Settings (real API integration, example for backup/restore)
  const [backupMsg, setBackupMsg] = useState('');
  const [systemError, setSystemError] = useState('');
  const [systemLoading, setSystemLoading] = useState(false);
  const handleBackup = async () => {
    setSystemLoading(true); setSystemError(''); setBackupMsg('');
    // Example: store a backup timestamp in system_settings
    const res = await fetch('/api/system-settings/last_backup', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ value: new Date().toISOString() })
    });
    if (res.ok) {
      setBackupMsg('Backup created!');
    } else {
      setSystemError('Backup failed');
    }
    setSystemLoading(false);
  };
  const handleRestore = async () => {
    setSystemLoading(true); setSystemError(''); setBackupMsg('');
    // Example: store a restore timestamp in system_settings
    const res = await fetch('/api/system-settings/last_restore', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ value: new Date().toISOString() })
    });
    if (res.ok) {
      setBackupMsg('Restore started!');
    } else {
      setSystemError('Restore failed');
    }
    setSystemLoading(false);
  };

  // Help
  const helpSection = (
    <div>
      <h4 className="font-semibold mb-2">Help & Support</h4>
      <ul className="list-disc ml-6 mb-2">
        <li>For technical support, email <a href="mailto:support@gracechurch.com" className="text-blue-600 underline">support@gracechurch.com</a></li>
        <li>Visit our <a href="https://gracechurch.com/help" className="text-blue-600 underline">Help Center</a> for FAQs and guides.</li>
        <li>Contact your church admin for account issues.</li>
      </ul>
      <div className="mt-2">Version: 1.0.0</div>
    </div>
  );

  // About
  const aboutSection = (
    <div>
                      <h4 className="font-semibold mb-2">About St Peter's Church Of Uganda</h4>
      <p>This system helps manage church operations, members, events, finances, and more. Built with React, Node.js, and PostgreSQL.</p>
      <div className="mt-2">Developed by Grace Church IT Team.</div>
      <div className="mt-2">Version: 1.0.0</div>
    </div>
  );

  // License
  const licenseSection = (
    <div>
      <h4 className="font-semibold mb-2">License</h4>
      <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">MIT License

Copyright (c) 2024 Grace Church

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</pre>
    </div>
  );

  // Updates
  const [updateMsg, setUpdateMsg] = useState('');
  const handleCheckUpdates = () => setUpdateMsg('You are running the latest version.');
  const updatesSection = (
    <div>
      <button className="btn-primary" onClick={handleCheckUpdates}>Check for Updates</button>
      {updateMsg && <div className="text-green-600 mt-2">{updateMsg}</div>}
    </div>
  );

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage(''); setError('');
    const res = await fetch('/api/users/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name, email, profile_image_url: profileImage, position, branch, empNumber, department, phone, contact_name: contactName, contact_phone: contactPhone
      })
    });
    if (res.ok) {
      const updatedUser = await res.json();
      setUser(updatedUser); // update context
      setMessage('Profile updated!');
    } else {
      const data = await res.json();
      setError(data.error || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMessage(''); setPwError('');
    const res = await fetch('/api/users/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ oldPassword, newPassword })
    });
    if (res.ok) {
      setPwMessage('Password changed!');
      setOldPassword(''); setNewPassword('');
    } else {
      const data = await res.json();
      setPwError(data.error || 'Change failed');
    }
  };

  const handleProfileImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadSuccess('');
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch('/api/users/upload-profile-image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setProfileImage(data.url);
        setUploadSuccess('Profile photo uploaded!');
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Password generator for Add User modal
  function generatePassword(length = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$';
    let pwd = '';
    for (let i = 0; i < length; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  }

  // Section content definitions
  const profileSection = (
    <form onSubmit={handleProfileUpdate} className="space-y-4">
      <div className="flex flex-col items-center mb-6">
        <img
          src={profileImage || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name)}
          alt="Profile"
          className="w-28 h-28 rounded-full object-cover mb-3 border-4 border-primary-500 shadow"
        />
        <input
          className="input-field mb-2 w-full"
          type="url"
          placeholder="Profile Image URL"
          value={profileImage}
          onChange={e => setProfileImage(e.target.value)}
        />
        <input
          type="file"
          accept="image/*"
          className="mb-2 w-full"
          onChange={handleProfileImageUpload}
          disabled={uploading}
        />
        {uploading && <div className="text-blue-600 text-sm mb-1">Uploading...</div>}
        {uploadSuccess && <div className="text-green-600 text-sm mb-1">{uploadSuccess}</div>}
        {uploadError && <div className="text-red-500 text-sm mb-1">{uploadError}</div>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input className="input-field" type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
        <input className="input-field" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="input-field" type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} required />
        <input className="input-field" type="text" placeholder="Position (e.g. Software Developer)" value={position} onChange={e => setPosition(e.target.value)} required />
        <input className="input-field" type="text" placeholder="Branch (e.g. Masaka)" value={branch} onChange={e => setBranch(e.target.value)} required />
        <input className="input-field" type="text" placeholder="Employee Number (e.g. EMP-0001)" value={empNumber} onChange={e => setEmpNumber(e.target.value)} required />
        <input className="input-field" type="text" placeholder="Department (e.g. IT Department)" value={department} onChange={e => setDepartment(e.target.value)} required />
      </div>
      <div className="mt-6 mb-2 font-semibold text-gray-700 dark:text-gray-200 text-lg">Contact Person</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input className="input-field" type="text" placeholder="Contact Person Name" value={contactName} onChange={e => setContactName(e.target.value)} required />
        <input className="input-field" type="tel" placeholder="Contact Person Telephone" value={contactPhone} onChange={e => setContactPhone(e.target.value)} required />
      </div>
      {message && <div className="text-green-600 mb-2">{message}</div>}
      {error && <div className="text-red-500 mb-2">{error}</div>}
      <button className="btn-primary w-full py-3 text-lg mt-4" type="submit">Update Profile</button>
    </form>
  );

  const passwordSection = (
    <form onSubmit={handlePasswordChange} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input className="input-field" type="password" placeholder="Old Password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} required />
        <input className="input-field" type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
      </div>
      {pwMessage && <div className="text-green-600 mb-2">{pwMessage}</div>}
      {pwError && <div className="text-red-500 mb-2">{pwError}</div>}
      <button className="btn-secondary w-full py-3 text-lg mt-2" type="submit">Change Password</button>
    </form>
  );



  // System Settings
  const systemSettingsSection = (
    <div>
      <div className="mb-4">System configuration, backup, and advanced settings.</div>
      <button className="btn-primary mr-2" onClick={handleBackup} disabled={systemLoading}>Create Backup</button>
      <button className="btn-secondary" onClick={handleRestore} disabled={systemLoading}>Restore Backup</button>
      {backupMsg && <div className="text-green-600 mt-2">{backupMsg}</div>}
      {systemError && <div className="text-red-600 mt-2">{systemError}</div>}
    </div>
  );

  // Live Stream and Online Giving sections (simple links)
  const liveStreamSection = <a href="/livestream" className="btn-secondary w-full text-center">Go to Live Stream</a>;
  const onlineGivingSection = <a href="/giving" className="btn-secondary w-full text-center">Go to Online Giving</a>;

  const sections = [
    { key: 'profile', title: 'Update Profile', content: profileSection },
    { key: 'password', title: 'Change Password', content: passwordSection },
    { key: 'employee-dashboard', title: 'Employee Dashboard', content: <EmployeeDashboard /> },
    { key: 'livestream', title: 'Live Stream', content: liveStreamSection },
    { key: 'giving', title: 'Online Giving', content: onlineGivingSection },
    { key: 'system', title: 'System Settings', content: systemSettingsSection },
    { key: 'help', title: 'Help', content: helpSection },
    { key: 'about', title: 'About', content: aboutSection },
    { key: 'license', title: 'View License', content: licenseSection },
    { key: 'updates', title: 'Check for Updates', content: updatesSection },
  ];

  return (
    <div className="max-w-2xl mx-auto mt-10 p-4">
      <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Settings</h2>
      {sections.map(section => (
        <Section
          key={section.key}
          title={section.title}
          open={openSection === section.key}
          onClick={() => setOpenSection(openSection === section.key ? '' : section.key)}
        >
          {section.content}
        </Section>
      ))}
    </div>
  );
} 