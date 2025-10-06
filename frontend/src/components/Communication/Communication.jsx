import { useState, useEffect } from 'react'
import axios from 'axios'

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-xl w-full max-w-md">
        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">{title}</h3>
        {children}
        <div className="flex justify-end mt-4">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Communication() {
  const [activeTab, setActiveTab] = useState('notifications')
  const [showCompose, setShowCompose] = useState(false)
  const [showEdit, setShowEdit] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showView, setShowView] = useState(null)
  const [showResend, setShowResend] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [showAddMember, setShowAddMember] = useState(false)
  const [showCreateTemplate, setShowCreateTemplate] = useState(false)
  const [newMember, setNewMember] = useState({ name: '', email: '', phone: '', family: '', groups: '' })
  const [newTemplate, setNewTemplate] = useState({ name: '', type: 'Email', lastUsed: '', usage: 0 })
  const [templates, setTemplates] = useState([
    { id: 1, name: 'Weekly Announcements', type: 'Email', lastUsed: '2024-01-15', usage: 12 },
    { id: 2, name: 'Event Reminder', type: 'SMS', lastUsed: '2024-01-14', usage: 8 },
    { id: 3, name: 'Prayer Request', type: 'Push', lastUsed: '2024-01-13', usage: 5 },
    { id: 4, name: 'Welcome New Member', type: 'Email', lastUsed: '2024-01-10', usage: 3 },
  ])
  const [directory, setDirectory] = useState([])
  const [directoryLoading, setDirectoryLoading] = useState(false)
  const [directoryError, setDirectoryError] = useState('')
  const [showEditMember, setShowEditMember] = useState(null)
  const [showUseTemplate, setShowUseTemplate] = useState(null);
  const [showEditTemplate, setShowEditTemplate] = useState(null);

  // Fetch notifications from backend
  useEffect(() => {
    setLoading(true)
    axios.get('/api/communication', { withCredentials: true })
      .then(res => setNotifications(res.data))
      .catch(() => setError('Failed to load notifications'))
      .finally(() => setLoading(false))
  }, [])

  // Fetch directory from backend when Directory tab is active
  useEffect(() => {
    if (activeTab === 'directory') {
      setDirectoryLoading(true)
      setDirectoryError('')
      axios.get('/api/members', { withCredentials: true })
        .then(res => setDirectory(res.data))
        .catch(() => setDirectoryError('Failed to load directory'))
        .finally(() => setDirectoryLoading(false))
    }
  }, [activeTab])

  // Add Notification
  const [newNotification, setNewNotification] = useState({
    type: 'Email', subject: '', recipients: 0, sentDate: '', status: 'Sent', openRate: '', body: ''
  })
  const handleAddNotification = async (e) => {
    e.preventDefault();
    setLoading(true)
    setError('')
    try {
      let sentDate = newNotification.sentDate;
      if (!sentDate) {
        const now = new Date();
        sentDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()}`;
      }
      const res = await axios.post('/api/communication', { ...newNotification, sentDate }, { withCredentials: true })
      setNotifications([res.data, ...notifications])
      setShowCompose(false)
      setNewNotification({ type: 'Email', subject: '', recipients: 0, sentDate: '', status: 'Sent', openRate: '', body: '' })
    } catch {
      setError('Failed to add notification')
    } finally {
      setLoading(false)
    }
  }

  // Edit Notification
  const handleEditNotification = async (e) => {
    e.preventDefault();
    setLoading(true)
    setError('')
    try {
      const res = await axios.put(`/api/communication/${showEdit.id}`, showEdit, { withCredentials: true })
      setNotifications(notifications.map(n => n.id === res.data.id ? res.data : n))
      setShowEdit(null)
    } catch {
      setError('Failed to update notification')
    } finally {
      setLoading(false)
    }
  }

  // Delete Notification
  const handleDeleteNotification = async (id) => {
    if (!window.confirm('Delete this notification?')) return
    setLoading(true)
    setError('')
    try {
      await axios.delete(`/api/communication/${id}`, { withCredentials: true })
      setNotifications(notifications.filter(n => n.id !== id))
    } catch {
      setError('Failed to delete notification')
    } finally {
      setLoading(false)
    }
  }

  // Add Member logic (POST to backend)
  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newMember,
        groups: newMember.groups.split(',').map(g => g.trim()).filter(Boolean)
      }
      await axios.post('/api/members', payload, { withCredentials: true })
      setShowAddMember(false)
      setNewMember({ name: '', email: '', phone: '', family: '', groups: '' })
      // Refresh directory
      setDirectoryLoading(true)
      axios.get('/api/members', { withCredentials: true })
        .then(res => setDirectory(res.data))
        .catch(() => setDirectoryError('Failed to load directory'))
        .finally(() => setDirectoryLoading(false))
    } catch {
      setDirectoryError('Failed to add member')
    }
  }

  // Edit Member logic (PATCH to backend)
  const handleEditMember = async (id, updatedData) => {
    try {
      const payload = {
        ...updatedData,
        groups: updatedData.groups.split(',').map(g => g.trim()).filter(Boolean)
      }
      await axios.patch(`/api/members/${id}`, payload, { withCredentials: true })
      setShowEditMember(null)
      // Refresh directory
      setDirectoryLoading(true)
      axios.get('/api/members', { withCredentials: true })
        .then(res => setDirectory(res.data))
        .catch(() => setDirectoryError('Failed to load directory'))
        .finally(() => setDirectoryLoading(false))
    } catch {
      setDirectoryError('Failed to update member')
    }
  }

  // Create Template logic
  const handleCreateTemplate = (e) => {
    e.preventDefault();
    setTemplates([...templates, { ...newTemplate, id: Date.now() }])
    setShowCreateTemplate(false)
    setNewTemplate({ name: '', type: 'Email', lastUsed: '', usage: 0 })
  }

  // Export Directory as CSV
  const handleExportDirectory = () => {
    const csvRows = [
      ['Name', 'Email', 'Phone', 'Family', 'Groups'],
      ...directory.map(m => [m.name, m.email, m.phone, m.family, m.groups.join('; ')]),
    ]
    const csvContent = csvRows.map(row => row.map(field => `"${field}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'directory.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalRecipients = notifications.reduce((sum, n) => sum + n.recipients, 0)
  // Fix avgOpenRate calculation
  const validOpenRates = notifications.filter(n => n.openRate && n.openRate !== 'N/A' && !isNaN(parseFloat(n.openRate)))
  const avgOpenRate = validOpenRates.length > 0 ?
    validOpenRates.reduce((sum, n) => sum + parseFloat(n.openRate), 0) / validOpenRates.length : null

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Communication Tools</h1>
        <p className="text-gray-600">Send notifications, manage church directory, and integrate with mobile apps.</p>
      </div>

      {/* Communication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Recipients</p>
              <p className="text-2xl font-bold text-blue-600">{totalRecipients.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📧</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Open Rate</p>
              <p className="text-2xl font-bold text-green-600">{avgOpenRate ? avgOpenRate.toFixed(1) : 'N/A'}%</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Directory Members</p>
              <p className="text-2xl font-bold text-purple-600">{directory.length}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Message Templates</p>
              <p className="text-2xl font-bold text-orange-600">{templates.length}</p>
            </div>
            <div className="text-3xl">📝</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'notifications', name: 'Notifications', count: notifications.length },
            { id: 'directory', name: 'Directory', count: directory.length },
            { id: 'templates', name: 'Templates', count: templates.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Mass Notifications</h2>
            <button onClick={() => setShowCompose(true)} className="btn-primary">Compose Message</button>
          </div>
          <div className="card">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 text-center text-gray-500">Loading notifications...</div>
              ) : error ? (
                <div className="p-6 text-center text-red-500">{error}</div>
              ) : notifications.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No notifications found. Click "Compose Message" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Open Rate</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {notifications.map((notification) => (
                      <tr key={notification.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            notification.type === 'Email' ? 'bg-blue-100 text-blue-800' :
                            notification.type === 'SMS' ? 'bg-green-100 text-green-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {notification.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{notification.subject || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{notification.recipients || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{
                            (() => {
                              const dateVal = notification.sentDate || notification.sentdate;
                              if (dateVal) {
                                const parts = dateVal.includes('-') && dateVal.split('-');
                                if (parts && parts.length === 3) {
                                  // If DD-MM-YYYY
                                  if (parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4) {
                                    return `${parts[0]}/${parts[1]}/${parts[2]}`;
                                  }
                                  // If YYYY-MM-DD
                                  if (parts[0].length === 4 && parts[1].length === 2 && parts[2].length === 2) {
                                    return `${parts[2]}/${parts[1]}/${parts[0]}`;
                                  }
                                }
                                // Fallback to Date parsing
                                const d = new Date(dateVal);
                                return !isNaN(d) ? d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : dateVal;
                              }
                              // Fallback: show today's date
                              const now = new Date();
                              return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth()+1).padStart(2, '0')}/${now.getFullYear()}`;
                            })()
                          }</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            notification.status === 'Sent' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {notification.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{notification.openRate || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button onClick={() => setShowView(notification)} className="text-primary-600 hover:text-primary-900 mr-3">View</button>
                          <button onClick={() => setShowEdit(notification)} className="text-gray-600 hover:text-gray-900">Edit</button>
                          <button onClick={() => handleDeleteNotification(notification.id)} className="text-red-600 hover:text-red-900">Delete</button>
                          <button onClick={() => { setShowResend(true); setResendMessage('Message resent!'); }} className="text-primary-600 hover:text-primary-900 ml-3">Resend</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Directory Tab */}
      {activeTab === 'directory' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Church Directory</h2>
            <div className="flex space-x-3">
              <button onClick={handleExportDirectory} className="btn-secondary">Export</button>
              <button onClick={() => setShowAddMember(true)} className="btn-primary">Add Member</button>
            </div>
          </div>

          <div className="card">
            <div className="overflow-x-auto">
              {directoryLoading ? (
                <div className="p-6 text-center text-gray-500">Loading directory...</div>
              ) : directoryError ? (
                <div className="p-6 text-center text-red-500">{directoryError}</div>
              ) : directory.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No directory members found. Click "Add Member" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Family</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Groups</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {directory.map((member) => (
                      <tr key={member.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{member.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{member.email}</div>
                          <div className="text-sm text-gray-500">{member.phone}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{member.family}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {(member.groups || []).map((group, index) => (
                              <span key={index} className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                                {group}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3">Contact</button>
                          <button className="text-gray-600 hover:text-gray-900">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Message Templates</h2>
            <button onClick={() => setShowCreateTemplate(true)} className="btn-primary">Create Template</button>
          </div>

          <div className="card">
            <div className="overflow-x-auto">
              {templates.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No message templates found. Click "Create Template" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Used</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage Count</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {templates.map((template) => (
                      <tr key={template.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{template.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            template.type === 'Email' ? 'bg-blue-100 text-blue-800' :
                            template.type === 'SMS' ? 'bg-green-100 text-green-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {template.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{template.lastUsed}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{template.usage}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3" onClick={() => setShowUseTemplate(template)}>Use</button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3" onClick={() => setShowEditTemplate(template)}>Edit</button>
                          <button className="text-red-600 hover:text-red-900" onClick={() => setTemplates(templates.filter(t => t.id !== template.id))}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {showView && (
        <Modal open={!!showView} onClose={() => setShowView(null)} title="Notification Details">
          <div className="mb-2"><b>Type:</b> {showView.type}</div>
          <div className="mb-2"><b>Subject:</b> {showView.subject}</div>
          <div className="mb-2"><b>Recipients:</b> {showView.recipients}</div>
          <div className="mb-2"><b>Sent Date:</b> {showView.sentDate}</div>
          <div className="mb-2"><b>Status:</b> {showView.status}</div>
          <div className="mb-2"><b>Open Rate:</b> {showView.openRate}</div>
          <div className="mb-2"><b>Body:</b> <pre className="whitespace-pre-wrap">{showView.body}</pre></div>
        </Modal>
      )}

      {showEdit && (
        <Modal open={!!showEdit} onClose={() => setShowEdit(null)} title="Edit Notification">
          <form onSubmit={handleEditNotification}>
            <select className="input-field mb-2" value={showEdit.type} onChange={e => setShowEdit({ ...showEdit, type: e.target.value })}>
              <option value="Email">Email</option>
              <option value="SMS">SMS</option>
              <option value="Push">Push</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Subject" value={showEdit.subject} onChange={e => setShowEdit({ ...showEdit, subject: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Recipients" value={showEdit.recipients} onChange={e => setShowEdit({ ...showEdit, recipients: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="text" placeholder="Sent Date" value={showEdit.sentDate} onChange={e => setShowEdit({ ...showEdit, sentDate: e.target.value })} required />
            <select className="input-field mb-2" value={showEdit.status} onChange={e => setShowEdit({ ...showEdit, status: e.target.value })}>
              <option value="Sent">Sent</option>
              <option value="Scheduled">Scheduled</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Open Rate" value={showEdit.openRate} onChange={e => setShowEdit({ ...showEdit, openRate: e.target.value })} />
            <textarea className="input-field mb-2" placeholder="Body" value={showEdit.body} onChange={e => setShowEdit({ ...showEdit, body: e.target.value })} />
            <button className="btn-primary w-full" type="submit">Save Changes</button>
          </form>
        </Modal>
      )}

      {showResend && (
        <Modal open={showResend} onClose={() => setShowResend(false)} title="Resend Notification">
          <div className="text-green-600 text-center">{resendMessage}</div>
        </Modal>
      )}

      {showAddMember && (
        <Modal open={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member">
          <form onSubmit={handleAddMember}>
            <input className="input-field mb-2" type="text" placeholder="Name" value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} required />
            <input className="input-field mb-2" type="email" placeholder="Email" value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Phone" value={newMember.phone} onChange={e => setNewMember({ ...newMember, phone: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Family" value={newMember.family} onChange={e => setNewMember({ ...newMember, family: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Groups (comma separated)" value={newMember.groups} onChange={e => setNewMember({ ...newMember, groups: e.target.value })} required />
            <button className="btn-primary w-full" type="submit">Add Member</button>
          </form>
        </Modal>
      )}

      {showCreateTemplate && (
        <Modal open={showCreateTemplate} onClose={() => setShowCreateTemplate(false)} title="Create Template">
          <form onSubmit={handleCreateTemplate}>
            <input className="input-field mb-2" type="text" placeholder="Name" value={newTemplate.name} onChange={e => setNewTemplate({ ...newTemplate, name: e.target.value })} required />
            <select className="input-field mb-2" value={newTemplate.type} onChange={e => setNewTemplate({ ...newTemplate, type: e.target.value })}>
              <option value="Email">Email</option>
              <option value="SMS">SMS</option>
              <option value="Push">Push</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Last Used" value={newTemplate.lastUsed} onChange={e => setNewTemplate({ ...newTemplate, lastUsed: e.target.value })} />
            <input className="input-field mb-2" type="number" placeholder="Usage" value={newTemplate.usage} onChange={e => setNewTemplate({ ...newTemplate, usage: e.target.value })} min="0" />
            <button className="btn-primary w-full" type="submit">Create Template</button>
          </form>
        </Modal>
      )}

      {showCompose && (
        <Modal open={showCompose} onClose={() => setShowCompose(false)} title="Compose Message">
          <form onSubmit={handleAddNotification}>
            <select className="input-field mb-2" value={newNotification.type} onChange={e => setNewNotification({ ...newNotification, type: e.target.value })}>
              <option value="Email">Email</option>
              <option value="SMS">SMS</option>
              <option value="Push">Push</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Subject" value={newNotification.subject} onChange={e => setNewNotification({ ...newNotification, subject: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Recipients" value={newNotification.recipients} onChange={e => setNewNotification({ ...newNotification, recipients: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="text" placeholder="Sent Date" value={newNotification.sentDate} onChange={e => setNewNotification({ ...newNotification, sentDate: e.target.value })} required />
            <select className="input-field mb-2" value={newNotification.status} onChange={e => setNewNotification({ ...newNotification, status: e.target.value })}>
              <option value="Sent">Sent</option>
              <option value="Scheduled">Scheduled</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Open Rate" value={newNotification.openRate} onChange={e => setNewNotification({ ...newNotification, openRate: e.target.value })} />
            <textarea className="input-field mb-2" placeholder="Body" value={newNotification.body} onChange={e => setNewNotification({ ...newNotification, body: e.target.value })} />
            <button className="btn-primary w-full" type="submit">Send Message</button>
          </form>
        </Modal>
      )}

      {showUseTemplate && (
        <Modal open={!!showUseTemplate} onClose={() => setShowUseTemplate(null)} title="Use Template">
          <div className="mb-2"><b>Name:</b> {showUseTemplate.name}</div>
          <div className="mb-2"><b>Type:</b> {showUseTemplate.type}</div>
          <div className="mb-2"><b>Last Used:</b> {showUseTemplate.lastUsed}</div>
          <div className="mb-2"><b>Usage Count:</b> {showUseTemplate.usage}</div>
          <button className="btn-primary w-full mt-4" onClick={() => setShowUseTemplate(null)}>Mark as Used</button>
        </Modal>
      )}
      {showEditTemplate && (
        <Modal open={!!showEditTemplate} onClose={() => setShowEditTemplate(null)} title="Edit Template">
          <form onSubmit={e => {
            e.preventDefault();
            setTemplates(templates.map(t => t.id === showEditTemplate.id ? showEditTemplate : t));
            setShowEditTemplate(null);
          }}>
            <input className="input-field mb-2" type="text" placeholder="Name" value={showEditTemplate.name} onChange={e => setShowEditTemplate({ ...showEditTemplate, name: e.target.value })} required />
            <select className="input-field mb-2" value={showEditTemplate.type} onChange={e => setShowEditTemplate({ ...showEditTemplate, type: e.target.value })}>
              <option value="Email">Email</option>
              <option value="SMS">SMS</option>
              <option value="Push">Push</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Last Used" value={showEditTemplate.lastUsed} onChange={e => setShowEditTemplate({ ...showEditTemplate, lastUsed: e.target.value })} />
            <input className="input-field mb-2" type="number" placeholder="Usage" value={showEditTemplate.usage} onChange={e => setShowEditTemplate({ ...showEditTemplate, usage: e.target.value })} min="0" />
            <button className="btn-primary w-full" type="submit">Save Changes</button>
          </form>
        </Modal>
      )}
    </div>
  )
} 