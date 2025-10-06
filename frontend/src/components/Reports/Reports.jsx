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

export default function Reports() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Custom Reports CRUD state
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [showAddReport, setShowAddReport] = useState(false);
  const [showEditReport, setShowEditReport] = useState(null);
  const [showRunResult, setShowRunResult] = useState(null);
  const [reportForm, setReportForm] = useState({ name: '', type: '', filters: '', schedule: '' });
  const [addReportError, setAddReportError] = useState('');
  const [addReportLoading, setAddReportLoading] = useState(false);

  // Fetch analytics
  const fetchAnalytics = (period) => {
    setLoading(true);
    setError('');
    axios.get(`/api/reports/analytics?period=${period}`, { withCredentials: true })
      .then(res => setAnalytics(res.data))
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { fetchAnalytics(selectedPeriod); }, [selectedPeriod]);

  // Fetch custom reports
  const fetchReports = () => {
    setReportsLoading(true);
    axios.get('/api/reports', { withCredentials: true })
      .then(res => setReports(res.data))
      .catch(() => setReports([]))
      .finally(() => setReportsLoading(false));
  };
  useEffect(() => { if (activeTab === 'reports') fetchReports(); }, [activeTab]);

  // Add report
  const handleAddReport = async (e) => {
    e.preventDefault();
    setAddReportError('');
    setAddReportLoading(true);
    try {
      await axios.post('/api/reports', reportForm, { withCredentials: true });
      setShowAddReport(false);
      setReportForm({ name: '', type: '', filters: '', schedule: '' });
      fetchReports();
    } catch (err) {
      setAddReportError(err?.response?.data?.message || 'Failed to create report');
    } finally {
      setAddReportLoading(false);
    }
  };
  // Edit report
  const handleEditReport = async (e) => {
    e.preventDefault();
    await axios.put(`/api/reports/${showEditReport.id}`, reportForm, { withCredentials: true });
    setShowEditReport(null);
    setReportForm({ name: '', type: '', filters: '', schedule: '' });
    fetchReports();
  };
  // Delete report
  const handleDeleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    await axios.delete(`/api/reports/${id}`, { withCredentials: true });
    fetchReports();
  };
  // Run report
  const handleRunReport = async (id) => {
    const res = await axios.post(`/api/reports/${id}/run`, {}, { withCredentials: true });
    setShowRunResult(res.data);
  };

  const handleExportAnalytics = async () => {
    try {
      const res = await axios.get(`/api/reports/analytics/export?period=${selectedPeriod}`, {
        responseType: 'blob',
        withCredentials: true
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `analytics-${selectedPeriod}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export analytics report');
    }
  };

  // Helper for loading/error
  const Loading = () => <div className="p-8 text-center text-lg">Loading...</div>;
  const ErrorMsg = ({ msg }) => <div className="p-4 text-red-600">{msg}</div>;

  // Fallbacks if analytics not loaded
  const keyMetrics = analytics ? [
    { name: 'Total Members', value: analytics.keyMetrics.members, change: '', trend: '' },
    { name: 'Average Attendance', value: analytics.keyMetrics.attendance, change: '', trend: '' },
    { name: 'Monthly Giving', value: `$${Number(analytics.keyMetrics.giving).toLocaleString()}`, change: '', trend: '' },
    { name: 'New Visitors', value: analytics.keyMetrics.visitors, change: '', trend: '' },
    { name: 'Active Small Groups', value: analytics.keyMetrics.groups, change: '', trend: '' },
    { name: 'Prayer Requests', value: analytics.keyMetrics.prayers, change: '', trend: '' },
  ] : [];

  const growthData = analytics ? {
    membership: analytics.growth.membership,
    attendance: analytics.growth.attendance,
    giving: analytics.growth.giving
  } : { membership: [], attendance: [], giving: [] };

  const topPerformers = analytics ? [
    { category: 'Most Attended Service', value: analytics.topPerformers.service?.service_name, attendance: analytics.topPerformers.service?.attendance },
    { category: 'Most Active Small Group', value: analytics.topPerformers.group?.name, members: analytics.topPerformers.group?.members },
    { category: 'Top Giving Month', value: analytics.topPerformers.givingMonth?.month, amount: `$${Number(analytics.topPerformers.givingMonth?.total || 0).toLocaleString()}` },
    { category: 'Most Viewed Sermon', value: analytics.topPerformers.sermon?.title, views: analytics.topPerformers.sermon?.views },
  ] : [];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">Track growth trends, generate custom reports, and analyze church data.</p>
      </div>
      {loading && <Loading />}
      {error && <ErrorMsg msg={error} />}
      {/* Period Selector */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          {['week', 'month', 'quarter', 'year'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                selectedPeriod === period
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={handleExportAnalytics}>Export Report</button>
      </div>
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {keyMetrics.map((metric, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{metric.name}</p>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview' },
            { id: 'growth', name: 'Growth Trends' },
            { id: 'reports', name: 'Custom Reports' }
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
            </button>
          ))}
        </nav>
      </div>
      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Growth Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Growth Trends</h3>
            <div className="space-y-4">
              {Object.entries(growthData).map(([category, data]) => (
                <div key={category} className="border-b border-gray-100 pb-4 last:border-b-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">{category}</span>
                    <span className="text-sm text-green-600">+{data.length > 0 ? data[data.length - 1].current : 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${data.length > 0 ? Math.min((data[data.length - 1].current / 10) * 100, 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Top Performers */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
            <div className="space-y-4">
              {topPerformers.map((performer, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{performer.category}</p>
                    <p className="text-sm text-gray-600">{performer.value}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">
                      {performer.attendance ? `${performer.attendance} people` : 
                       performer.members ? `${performer.members} members` :
                       performer.amount ? performer.amount :
                       `${performer.views} views`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Growth Trends Tab */}
      {activeTab === 'growth' && (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(growthData).map(([category, data]) => (
              <div key={category} className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">{category} Growth</h3>
                <div className="space-y-3">
                  {data.map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{item.month}</span>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {category === 'giving' ? `$${Number(item.current).toLocaleString()}` : Number(item.current).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Custom Reports Tab */}
      {activeTab === 'reports' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Custom Reports</h2>
            <button className="btn-primary" onClick={() => setShowAddReport(true)}>Create Report</button>
          </div>
          <div className="card">
            {reportsLoading ? <div className="p-4">Loading...</div> : reports.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No reports found. Click "Create Report" to get started.</div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{report.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{report.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{report.schedule}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-primary-600 hover:text-primary-900 mr-3" onClick={() => { setShowEditReport(report); setReportForm(report); }}>Edit</button>
                        <button className="text-gray-600 hover:text-gray-900 mr-3" onClick={() => handleDeleteReport(report.id)}>Delete</button>
                        <button className="text-green-600 hover:text-green-900" onClick={() => handleRunReport(report.id)}>Run Now</button>
                        <button className="text-blue-600 hover:text-blue-900" onClick={() => window.open(`/api/reports/${report.id}/export`, '_blank')}>Export</button>
                        <button className="text-purple-600 hover:text-purple-900 ml-2" onClick={() => window.open(`/api/reports/${report.id}/export-pdf`, '_blank')}>Export PDF</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {/* Add Report Modal */}
          <Modal open={showAddReport} onClose={() => setShowAddReport(false)} title="Create Report">
            <form onSubmit={handleAddReport} className="space-y-4">
              <input className="input" placeholder="Name" value={reportForm.name} onChange={e => setReportForm({ ...reportForm, name: e.target.value })} required />
              <input className="input" placeholder="Type" value={reportForm.type} onChange={e => setReportForm({ ...reportForm, type: e.target.value })} />
              <input className="input" placeholder="Filters (JSON)" value={reportForm.filters} onChange={e => setReportForm({ ...reportForm, filters: e.target.value })} />
              <input className="input" placeholder="Schedule" value={reportForm.schedule} onChange={e => setReportForm({ ...reportForm, schedule: e.target.value })} />
              {addReportError && <div className="text-red-600 text-sm">{addReportError}</div>}
              <button className="btn-primary w-full" type="submit" disabled={addReportLoading}>{addReportLoading ? 'Creating...' : 'Create'}</button>
            </form>
          </Modal>
          {/* Edit Report Modal */}
          <Modal open={!!showEditReport} onClose={() => setShowEditReport(null)} title="Edit Report">
            {showEditReport && (
              <form onSubmit={handleEditReport} className="space-y-4">
                <input className="input" placeholder="Name" value={reportForm.name} onChange={e => setReportForm({ ...reportForm, name: e.target.value })} required />
                <input className="input" placeholder="Type" value={reportForm.type} onChange={e => setReportForm({ ...reportForm, type: e.target.value })} />
                <input className="input" placeholder="Filters (JSON)" value={reportForm.filters} onChange={e => setReportForm({ ...reportForm, filters: e.target.value })} />
                <input className="input" placeholder="Schedule" value={reportForm.schedule} onChange={e => setReportForm({ ...reportForm, schedule: e.target.value })} />
                <button className="btn-primary w-full" type="submit">Update</button>
              </form>
            )}
          </Modal>
          {/* Run Report Result Modal */}
          <Modal open={!!showRunResult} onClose={() => setShowRunResult(null)} title="Report Result">
            <pre className="bg-gray-100 p-4 rounded text-xs overflow-x-auto">{JSON.stringify(showRunResult, null, 2)}</pre>
          </Modal>
        </div>
      )}
    </div>
  );
} 