import { useState, useEffect } from 'react';
import axios from 'axios';

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md">
        <h3 className="text-lg font-bold mb-4 text-gray-900">{title}</h3>
        {children}
        <div className="flex justify-end mt-4">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Pastoral() {
  const [activeTab, setActiveTab] = useState('prayer');
  // State for each section
  const [prayerRequests, setPrayerRequests] = useState([]);
  const [smallGroups, setSmallGroups] = useState([]);
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal states
  const [showAddPrayer, setShowAddPrayer] = useState(false);
  const [showEditPrayer, setShowEditPrayer] = useState(null);
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [showEditGroup, setShowEditGroup] = useState(null);
  const [showAddSermon, setShowAddSermon] = useState(false);
  const [showEditSermon, setShowEditSermon] = useState(null);

  // Add state for viewing and editing
  const [viewPrayer, setViewPrayer] = useState(null);
  const [editPrayer, setEditPrayer] = useState(null);

  // Fetch data
  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/api/pastoral/prayer-requests', { withCredentials: true }),
      axios.get('/api/pastoral/groups', { withCredentials: true }),
      axios.get('/api/pastoral/sermons', { withCredentials: true })
    ])
      .then(([pr, gr, se]) => {
        setPrayerRequests(pr.data);
        setSmallGroups(gr.data);
        setSermons(se.data);
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  // Prayer Request CRUD
  const [newPrayer, setNewPrayer] = useState({
    requester: '', request: '', category: '', date_submitted: '', status: 'Active', answered: false, confidential: false
  });
  const handleAddPrayer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Ensure date_submitted is sent in YYYY-MM-DD format
      const payload = {
        ...newPrayer,
        date_submitted: newPrayer.date_submitted ? new Date(newPrayer.date_submitted).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      };
      const res = await axios.post('/api/pastoral/prayer-requests', payload, { withCredentials: true });
      setPrayerRequests([res.data, ...prayerRequests]);
      setShowAddPrayer(false);
      setNewPrayer({ requester: '', request: '', category: '', date_submitted: '', status: 'Active', answered: false, confidential: false });
    } catch {
      setError('Failed to add prayer request');
    } finally {
      setLoading(false);
    }
  };
  const handleEditPrayer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(`/api/pastoral/prayer-requests/${showEditPrayer.id}`, showEditPrayer, { withCredentials: true });
      setPrayerRequests(prayerRequests.map(p => p.id === res.data.id ? res.data : p));
      setShowEditPrayer(null);
    } catch {
      setError('Failed to update prayer request');
    } finally {
      setLoading(false);
    }
  };
  const handleDeletePrayer = async (id) => {
    if (!window.confirm('Delete this prayer request?')) return;
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/api/pastoral/prayer-requests/${id}`, { withCredentials: true });
      setPrayerRequests(prayerRequests.filter(p => p.id !== id));
    } catch {
      setError('Failed to delete prayer request');
    } finally {
      setLoading(false);
    }
  };

  // Handler for Mark Answered
  const handleMarkAnswered = async (id) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(`/api/pastoral/prayer-requests/${id}`, { status: 'Answered' }, { withCredentials: true });
      setPrayerRequests(prayerRequests.map(p => p.id === id ? { ...p, status: 'Answered' } : p));
    } catch {
      setError('Failed to mark as answered');
    } finally {
      setLoading(false);
    }
  };

  // Small Group CRUD
  const [newGroup, setNewGroup] = useState({
    name: '', leader: '', members: 0, meeting_day: '', meeting_time: '', location: '', status: 'Active'
  });
  const handleAddGroup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/pastoral/groups', newGroup, { withCredentials: true });
      setSmallGroups([res.data, ...smallGroups]);
      setShowAddGroup(false);
      setNewGroup({ name: '', leader: '', members: 0, meeting_day: '', meeting_time: '', location: '', status: 'Active' });
    } catch {
      setError('Failed to add group');
    } finally {
      setLoading(false);
    }
  };
  const handleEditGroup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(`/api/pastoral/groups/${showEditGroup.id}`, showEditGroup, { withCredentials: true });
      setSmallGroups(smallGroups.map(g => g.id === res.data.id ? res.data : g));
      setShowEditGroup(null);
    } catch {
      setError('Failed to update group');
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteGroup = async (id) => {
    if (!window.confirm('Delete this group?')) return;
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/api/pastoral/groups/${id}`, { withCredentials: true });
      setSmallGroups(smallGroups.filter(g => g.id !== id));
    } catch {
      setError('Failed to delete group');
    } finally {
      setLoading(false);
    }
  };

  // Sermon CRUD
  const [newSermon, setNewSermon] = useState({
    title: '', speaker: '', date: '', duration: '', type: '', views: 0, downloads: 0, file_url: '', live_stream: false
  });
  const handleAddSermon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/pastoral/sermons', newSermon, { withCredentials: true });
      setSermons([res.data, ...sermons]);
      setShowAddSermon(false);
      setNewSermon({ title: '', speaker: '', date: '', duration: '', type: '', views: 0, downloads: 0, file_url: '', live_stream: false });
    } catch {
      setError('Failed to add sermon');
    } finally {
      setLoading(false);
    }
  };
  const handleEditSermon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(`/api/pastoral/sermons/${showEditSermon.id}`, showEditSermon, { withCredentials: true });
      setSermons(sermons.map(s => s.id === res.data.id ? res.data : s));
      setShowEditSermon(null);
    } catch {
      setError('Failed to update sermon');
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteSermon = async (id) => {
    if (!window.confirm('Delete this sermon?')) return;
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/api/pastoral/sermons/${id}`, { withCredentials: true });
      setSermons(sermons.filter(s => s.id !== id));
    } catch {
      setError('Failed to delete sermon');
    } finally {
      setLoading(false);
    }
  };

  const activePrayers = prayerRequests.filter(p => p.status === 'Active').length
  const totalGroups = smallGroups.length
  const totalSermons = sermons.length
  const totalViews = sermons.reduce((sum, s) => sum + s.views, 0)

  // Helper for loading/error
  const Loading = () => <div className="p-8 text-center text-lg">Loading...</div>;
  const ErrorMsg = ({ msg }) => <div className="p-4 text-red-600">{msg}</div>;

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pastoral & Discipleship Tools</h1>
        <p className="text-gray-600">Manage prayer requests, small groups, and sermon/media library.</p>
      </div>
      {loading && <Loading />}
      {error && <ErrorMsg msg={error} />}

      {/* Pastoral Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Prayers</p>
              <p className="text-2xl font-bold text-blue-600">{activePrayers}</p>
            </div>
            <div className="text-3xl">🙏</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Small Groups</p>
              <p className="text-2xl font-bold text-green-600">{totalGroups}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sermons</p>
              <p className="text-2xl font-bold text-purple-600">{totalSermons}</p>
            </div>
            <div className="text-3xl">📖</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Views</p>
              <p className="text-2xl font-bold text-orange-600">{totalViews.toLocaleString()}</p>
            </div>
            <div className="text-3xl">👁️</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'prayer', name: 'Prayer Requests', count: prayerRequests.length },
            { id: 'groups', name: 'Small Groups', count: smallGroups.length },
            { id: 'sermons', name: 'Sermon Library', count: sermons.length }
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

      {/* Prayer Requests Tab */}
      {activeTab === 'prayer' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Prayer Request Tracking</h2>
            <button onClick={() => setShowAddPrayer(true)} className="btn-primary">Submit Prayer Request</button>
          </div>

          <div className="card">
            {prayerRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="text-5xl mb-4">🙏</div>
                <div className="text-lg font-semibold mb-2">No prayer requests yet</div>
                <div className="text-gray-500 mb-4">All prayer requests will appear here. Encourage your community to submit their needs.</div>
                <button
                  onClick={() => setShowAddPrayer(true)}
                  className="btn-primary"
                >
                  Submit Prayer Request
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requester</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confidential</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {prayerRequests.map((request) => (
                      <tr key={request.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{request.requester}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">{request.request}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            request.category === 'Health' ? 'bg-red-100 text-red-800' :
                            request.category === 'Employment' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {request.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{request.date_submitted ? new Date(request.date_submitted).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            request.status === 'Active' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {request.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            request.confidential ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {request.confidential ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3" onClick={() => setViewPrayer(request)}>View</button>
                          <button className="text-green-600 hover:text-green-900 mr-3" onClick={() => handleMarkAnswered(request.id)}>Mark Answered</button>
                          <button className="text-gray-600 hover:text-gray-900" onClick={() => setEditPrayer(request)}>Update</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Small Groups Tab */}
      {activeTab === 'groups' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Small Group Management</h2>
            <button className="btn-primary" onClick={() => setShowAddGroup(true)}>Create Group</button>
          </div>

          <div className="card">
            {smallGroups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="text-5xl mb-4">👥</div>
                <div className="text-lg font-semibold mb-2">No small groups yet</div>
                <div className="text-gray-500 mb-4">Start building community by creating your first small group.</div>
                <button className="btn-primary">Create Group</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Group Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leader</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Members</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Meeting Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {smallGroups.map((group) => (
                      <tr key={group.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{group.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{group.leader}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{group.members}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{group.meetingDay}</div>
                          <div className="text-sm text-gray-500">{group.meetingTime}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{group.location}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            {group.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3">Manage</button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3">Attendance</button>
                          <button className="text-green-600 hover:text-green-900">Contact</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sermon Library Tab */}
      {activeTab === 'sermons' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Sermon & Media Library</h2>
            <button className="btn-primary" onClick={() => setShowAddSermon(true)}>Upload Media</button>
          </div>

          <div className="card">
            {sermons.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="text-5xl mb-4">📖</div>
                <div className="text-lg font-semibold mb-2">No sermons or media yet</div>
                <div className="text-gray-500 mb-4">Upload your first sermon or media file to start building your library.</div>
                <button className="btn-primary">Upload Media</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Speaker</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Live Stream</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sermons.map((sermon) => (
                      <tr key={sermon.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{sermon.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sermon.speaker}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sermon.date ? new Date(sermon.date).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }) : ''}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            sermon.type === 'Sermon' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                          }`}>
                            {sermon.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sermon.duration}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sermon.views.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">{sermon.downloads} downloads</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            sermon.liveStream ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {sermon.liveStream ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3">Play</button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3">Download</button>
                          <button className="text-green-600 hover:text-green-900">Share</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {showAddPrayer && (
        <Modal open={showAddPrayer} onClose={() => setShowAddPrayer(false)} title="Submit Prayer Request">
          <form onSubmit={handleAddPrayer} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Requester</label>
              <input className="input" value={newPrayer.requester} onChange={e => setNewPrayer({ ...newPrayer, requester: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium">Prayer Request</label>
              <textarea className="input" value={newPrayer.request} onChange={e => setNewPrayer({ ...newPrayer, request: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium">Category</label>
              <input className="input" value={newPrayer.category} onChange={e => setNewPrayer({ ...newPrayer, category: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium">Date</label>
              <input type="date" className="input" value={newPrayer.date_submitted} onChange={e => setNewPrayer({ ...newPrayer, date_submitted: e.target.value })} />
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="confidential" checked={newPrayer.confidential} onChange={e => setNewPrayer({ ...newPrayer, confidential: e.target.checked })} />
              <label htmlFor="confidential" className="ml-2 text-sm">Confidential</label>
            </div>
            <div className="flex justify-end mt-4">
              <button type="submit" className="btn-primary">Submit</button>
            </div>
          </form>
        </Modal>
      )}
      {/* Edit Prayer Modal */}
      <Modal open={!!showEditPrayer} onClose={() => setShowEditPrayer(null)} title="Update Prayer Request">
        {showEditPrayer && (
          <form onSubmit={handleEditPrayer} className="space-y-4">
            <input className="input" placeholder="Requester" value={showEditPrayer.requester} onChange={e => setShowEditPrayer({ ...showEditPrayer, requester: e.target.value })} required />
            <textarea className="input" placeholder="Request" value={showEditPrayer.request} onChange={e => setShowEditPrayer({ ...showEditPrayer, request: e.target.value })} required />
            <input className="input" placeholder="Category" value={showEditPrayer.category} onChange={e => setShowEditPrayer({ ...showEditPrayer, category: e.target.value })} />
            <input className="input" type="date" value={showEditPrayer.date_submitted} onChange={e => setShowEditPrayer({ ...showEditPrayer, date_submitted: e.target.value })} />
            <label className="flex items-center"><input type="checkbox" checked={showEditPrayer.confidential} onChange={e => setShowEditPrayer({ ...showEditPrayer, confidential: e.target.checked })} /> <span className="ml-2">Confidential</span></label>
            <button className="btn-primary w-full" type="submit">Update</button>
          </form>
        )}
      </Modal>
      {/* View Modal */}
      {viewPrayer && (
        <Modal open={!!viewPrayer} onClose={() => setViewPrayer(null)} title="Prayer Request Details">
          <div className="mb-2"><b>Requester:</b> {viewPrayer.requester}</div>
          <div className="mb-2"><b>Request:</b> {viewPrayer.request}</div>
          <div className="mb-2"><b>Category:</b> {viewPrayer.category}</div>
          <div className="mb-2"><b>Date:</b> {viewPrayer.dateSubmitted ? new Date(viewPrayer.dateSubmitted).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
          <div className="mb-2"><b>Status:</b> {viewPrayer.status}</div>
          <div className="mb-2"><b>Confidential:</b> {viewPrayer.confidential ? 'Yes' : 'No'}</div>
        </Modal>
      )}
      {/* Edit Modal */}
      {editPrayer && (
        <Modal open={!!editPrayer} onClose={() => setEditPrayer(null)} title="Edit Prayer Request">
          <form onSubmit={handleEditPrayer}>
            <div className="mb-2">
              <label className="block text-sm font-medium">Request</label>
              <input className="input" value={editPrayer.request} onChange={e => setEditPrayer({ ...editPrayer, request: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Category</label>
              <input className="input" value={editPrayer.category} onChange={e => setEditPrayer({ ...editPrayer, category: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Status</label>
              <select className="input" value={editPrayer.status} onChange={e => setEditPrayer({ ...editPrayer, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Answered">Answered</option>
              </select>
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Confidential</label>
              <select className="input" value={editPrayer.confidential} onChange={e => setEditPrayer({ ...editPrayer, confidential: e.target.value === 'true' })}>
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>
            <div className="flex justify-end mt-4">
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        </Modal>
      )}
      <Modal open={showAddGroup} onClose={() => setShowAddGroup(false)} title="Create Group">
        <form onSubmit={handleAddGroup} className="space-y-4">
          <input className="input" placeholder="Group Name" value={newGroup.name} onChange={e => setNewGroup({ ...newGroup, name: e.target.value })} required />
          <input className="input" placeholder="Leader" value={newGroup.leader} onChange={e => setNewGroup({ ...newGroup, leader: e.target.value })} />
          <input className="input" type="number" placeholder="Members" value={newGroup.members} onChange={e => setNewGroup({ ...newGroup, members: e.target.value })} />
          <input className="input" placeholder="Meeting Day" value={newGroup.meeting_day} onChange={e => setNewGroup({ ...newGroup, meeting_day: e.target.value })} />
          <input className="input" placeholder="Meeting Time" value={newGroup.meeting_time} onChange={e => setNewGroup({ ...newGroup, meeting_time: e.target.value })} />
          <input className="input" placeholder="Location" value={newGroup.location} onChange={e => setNewGroup({ ...newGroup, location: e.target.value })} />
          <button className="btn-primary w-full" type="submit">Create</button>
        </form>
      </Modal>
      {/* Edit Group Modal */}
      <Modal open={!!showEditGroup} onClose={() => setShowEditGroup(null)} title="Update Group">
        {showEditGroup && (
          <form onSubmit={handleEditGroup} className="space-y-4">
            <input className="input" placeholder="Group Name" value={showEditGroup.name} onChange={e => setShowEditGroup({ ...showEditGroup, name: e.target.value })} required />
            <input className="input" placeholder="Leader" value={showEditGroup.leader} onChange={e => setShowEditGroup({ ...showEditGroup, leader: e.target.value })} />
            <input className="input" type="number" placeholder="Members" value={showEditGroup.members} onChange={e => setShowEditGroup({ ...showEditGroup, members: e.target.value })} />
            <input className="input" placeholder="Meeting Day" value={showEditGroup.meeting_day} onChange={e => setShowEditGroup({ ...showEditGroup, meeting_day: e.target.value })} />
            <input className="input" placeholder="Meeting Time" value={showEditGroup.meeting_time} onChange={e => setShowEditGroup({ ...showEditGroup, meeting_time: e.target.value })} />
            <input className="input" placeholder="Location" value={showEditGroup.location} onChange={e => setShowEditGroup({ ...showEditGroup, location: e.target.value })} />
            <button className="btn-primary w-full" type="submit">Update</button>
          </form>
        )}
      </Modal>
      <Modal open={showAddSermon} onClose={() => setShowAddSermon(false)} title="Upload Media">
        <form onSubmit={handleAddSermon} className="space-y-4">
          <input className="input" placeholder="Title" value={newSermon.title} onChange={e => setNewSermon({ ...newSermon, title: e.target.value })} required />
          <input className="input" placeholder="Speaker" value={newSermon.speaker} onChange={e => setNewSermon({ ...newSermon, speaker: e.target.value })} />
          <input className="input" type="date" value={newSermon.date} onChange={e => setNewSermon({ ...newSermon, date: e.target.value })} />
          <input className="input" placeholder="Duration" value={newSermon.duration} onChange={e => setNewSermon({ ...newSermon, duration: e.target.value })} />
          <input className="input" placeholder="Type" value={newSermon.type} onChange={e => setNewSermon({ ...newSermon, type: e.target.value })} />
          <input className="input" placeholder="File URL" value={newSermon.file_url} onChange={e => setNewSermon({ ...newSermon, file_url: e.target.value })} />
          <label className="flex items-center"><input type="checkbox" checked={newSermon.live_stream} onChange={e => setNewSermon({ ...newSermon, live_stream: e.target.checked })} /> <span className="ml-2">Live Stream</span></label>
          <button className="btn-primary w-full" type="submit">Upload</button>
        </form>
      </Modal>
      {/* Edit Sermon Modal */}
      <Modal open={!!showEditSermon} onClose={() => setShowEditSermon(null)} title="Update Media">
        {showEditSermon && (
          <form onSubmit={handleEditSermon} className="space-y-4">
            <input className="input" placeholder="Title" value={showEditSermon.title} onChange={e => setShowEditSermon({ ...showEditSermon, title: e.target.value })} required />
            <input className="input" placeholder="Speaker" value={showEditSermon.speaker} onChange={e => setShowEditSermon({ ...showEditSermon, speaker: e.target.value })} />
            <input className="input" type="date" value={showEditSermon.date} onChange={e => setShowEditSermon({ ...showEditSermon, date: e.target.value })} />
            <input className="input" placeholder="Duration" value={showEditSermon.duration} onChange={e => setShowEditSermon({ ...showEditSermon, duration: e.target.value })} />
            <input className="input" placeholder="Type" value={showEditSermon.type} onChange={e => setShowEditSermon({ ...showEditSermon, type: e.target.value })} />
            <input className="input" placeholder="File URL" value={showEditSermon.file_url} onChange={e => setShowEditSermon({ ...showEditSermon, file_url: e.target.value })} />
            <label className="flex items-center"><input type="checkbox" checked={showEditSermon.live_stream} onChange={e => setShowEditSermon({ ...showEditSermon, live_stream: e.target.checked })} /> <span className="ml-2">Live Stream</span></label>
            <button className="btn-primary w-full" type="submit">Update</button>
          </form>
        )}
      </Modal>
    </div>
  )
} 