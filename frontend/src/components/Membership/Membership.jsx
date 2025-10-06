import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid';
import Papa from 'papaparse';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Membership() {
  const [activeTab, setActiveTab] = useState('members')
  const [showAddMember, setShowAddMember] = useState(false)
  const [showAddVisitor, setShowAddVisitor] = useState(false)
  const [showRecordAttendance, setShowRecordAttendance] = useState(false)
  const [members, setMembers] = useState([])
  const [visitors, setVisitors] = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // Add date_of_birth and gender to newMember and newVisitor state
  const [newMember, setNewMember] = useState({ name: '', email: '', phone: '', home: '', joinDate: '', status: 'Active', date_of_birth: '', gender: '' })
  const [newVisitor, setNewVisitor] = useState({ name: '', email: '', phone: '', visit_date: '', notes: '', date_of_birth: '', gender: '' })
  const [newAttendance, setNewAttendance] = useState({ member_id: '', attended_at: '' })
  const [attendanceDate, setAttendanceDate] = useState('');
  const [attendanceSection, setAttendanceSection] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState([]); // [{member_id, attended, notes}]
  const [attendanceSectionFilter, setAttendanceSectionFilter] = useState('');
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyMember, setHistoryMember] = useState(null);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [multiSection, setMultiSection] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [showEditMember, setShowEditMember] = useState(false);
  // Add date_of_birth and gender to editMemberData state
  const [editMemberData, setEditMemberData] = useState(null);
  const [volunteerHistory, setVolunteerHistory] = useState([]);

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      // Fetch members
      const resMembers = await fetch('/api/members/category/member', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const membersData = await resMembers.json()
      setMembers(membersData)
      setAttendanceRecords(membersData.map(m => ({ member_id: m.id, attended: false, notes: '' })));
      // Fetch visitors
      const resVisitors = await fetch('/api/members/visitors', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const visitorsData = await resVisitors.json();
      setVisitors(visitorsData)
      // Fetch attendance
      const resAttendance = await fetch('/api/attendance', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const attendanceData = await resAttendance.json()
      setAttendance(attendanceData)
      setFilteredAttendance(attendanceData);
      setError(null)
    } catch (err) {
      setError('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  // Add/Edit/Delete/Contact/Convert/Record handlers and modals
  const handleAddMember = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newMember)
      })
      setShowAddMember(false)
      setNewMember({ name: '', email: '', phone: '', home: '', joinDate: '', status: 'Active', date_of_birth: '', gender: '' })
      fetchAll()
    } catch (err) {
      setError('Failed to add member')
    }
  }

  const handleEditMember = async (id, updatedData) => {
    setError("");
    try {
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to update member');
        return;
      }
      fetchAll();
      setShowEditMember(false);
    } catch (err) {
      setError('Failed to update member');
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return
    try {
      await fetch(`/api/members/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      fetchAll()
    } catch (err) {
      setError('Failed to delete member')
    }
  }

  const handleAddVisitor = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await fetch("/api/members/visitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newVisitor.name,
          email: newVisitor.email,
          phone: newVisitor.phone,
          visit_date: newVisitor.visit_date,
          notes: newVisitor.notes,
          date_of_birth: newVisitor.date_of_birth,
          gender: newVisitor.gender
        })
      });
      setShowAddVisitor(false);
      setNewVisitor({ name: "", email: "", phone: "", visit_date: "", notes: "", date_of_birth: "", gender: "" });
      fetchAll();
    } catch (err) {
      setError("Failed to add visitor");
    }
  };

  const handleConvertVisitor = async (id) => {
    try {
      await fetch(`/api/members/convert/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      fetchAll()
    } catch (err) {
      setError('Failed to convert visitor')
    }
  }

  const handleRecordAttendance = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newAttendance)
      })
      setShowRecordAttendance(false)
      fetchAll()
    } catch (err) {
      setError('Failed to record attendance')
    }
  }

  // Add visitor-specific handlers
  const handleDeleteVisitor = async (id) => {
    try {
      await fetch(`/api/members/visitors/${id}`, { method: 'DELETE' });
      fetchAll();
    } catch (err) {
      setError('Failed to delete visitor');
    }
  };
  const handleConvertVisitorFromVisitors = async (id) => {
    try {
      const res = await fetch(`/api/members/visitors/${id}/convert`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to convert visitor');
        return;
      }
      fetchAll();
    } catch (err) {
      setError('Failed to convert visitor');
    }
  };

  // Add export to CSV function
  const exportAttendanceToCSV = () => {
    const csv = Papa.unparse(filteredAttendance.map(r => ({
      Member: members.find(m => m.id === r.member_id)?.name || r.member_id,
      Date: r.attended_at,
      Section: r.section,
      Notes: r.notes
    })));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'attendance.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Advanced filter handler
  const handleAdvancedFilter = async () => {
    let url = '';
    if (dateRange.start && dateRange.end && multiSection) {
      url = `/api/attendance/sections?sections=${encodeURIComponent(multiSection)}`;
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      let data = await res.json();
      data = data.filter(r => r.attended_at >= dateRange.start && r.attended_at <= dateRange.end);
      setFilteredAttendance(data);
    } else if (dateRange.start && dateRange.end) {
      url = `/api/attendance/daterange?start=${dateRange.start}&end=${dateRange.end}`;
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      setFilteredAttendance(await res.json());
    } else if (multiSection) {
      url = `/api/attendance/sections?sections=${encodeURIComponent(multiSection)}`;
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      setFilteredAttendance(await res.json());
    } else {
      setFilteredAttendance(attendance);
    }
  };

  // Export chart data functions
  const exportChartData = (data, filename, headers) => {
    const csv = Papa.unparse({
      fields: headers,
      data: data.map(row => headers.map(h => row[h]))
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Place this block at the top of the component, before the return statement:
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7); // 'YYYY-MM'
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = lastMonthDate.toISOString().slice(0, 7);
  const attendanceThisMonth = filteredAttendance.filter(r => r.attended_at && r.attended_at.startsWith(thisMonth));
  const attendanceLastMonth = filteredAttendance.filter(r => r.attended_at && r.attended_at.startsWith(lastMonth));
  const totalAttendanceThisMonth = attendanceThisMonth.length;
  const totalAttendanceLastMonth = attendanceLastMonth.length;
  const attendanceGrowth = totalAttendanceLastMonth > 0 ? (((totalAttendanceThisMonth - totalAttendanceLastMonth) / totalAttendanceLastMonth) * 100).toFixed(1) : 'N/A';
  const sectionCountMap = attendanceThisMonth.reduce((acc, rec) => {
    acc[rec.section] = (acc[rec.section] || 0) + 1;
    return acc;
  }, {});
  const mostActiveSection = Object.entries(sectionCountMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
  const memberCountMap = attendanceThisMonth.reduce((acc, rec) => {
    acc[rec.member_id] = (acc[rec.member_id] || 0) + 1;
    return acc;
  }, {});
  const topMemberId = Object.entries(memberCountMap).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topAttendingMember = members.find(m => m.id === Number(topMemberId))?.name || 'N/A';

  // Move all chart data calculations to the top of the component, before the return statement:
  const sectionCounts = filteredAttendance.reduce((acc, rec) => {
    acc[rec.section] = (acc[rec.section] || 0) + 1;
    return acc;
  }, {});
  const sectionChartData = Object.entries(sectionCounts).map(([section, count]) => ({ section, count }));
  const pieData = sectionChartData;
  const COLORS = ['#2563eb', '#10b981', '#f59e42', '#ef4444', '#a21caf', '#fbbf24', '#6366f1', '#14b8a6'];
  const memberCounts = filteredAttendance.reduce((acc, rec) => {
    acc[rec.member_id] = (acc[rec.member_id] || 0) + 1;
    return acc;
  }, {});
  const memberChartData = Object.entries(memberCounts).map(([member_id, count]) => ({ name: members.find(m => m.id === Number(member_id))?.name || member_id, count }));
  const dateSectionMap = {};
  filteredAttendance.forEach(rec => {
    if (!dateSectionMap[rec.attended_at]) dateSectionMap[rec.attended_at] = {};
    dateSectionMap[rec.attended_at][rec.section] = (dateSectionMap[rec.attended_at][rec.section] || 0) + 1;
  });
  const allSections = Array.from(new Set(filteredAttendance.map(r => r.section)));
  const stackedBarData = Object.entries(dateSectionMap).map(([date, sections]) => {
    const row = { date };
    allSections.forEach(section => {
      row[section] = sections[section] || 0;
    });
    return row;
  });

  const attendanceChartData = Object.values(filteredAttendance.reduce((acc, rec) => {
    if (!rec.attended_at) return acc;
    if (!acc[rec.attended_at]) acc[rec.attended_at] = { date: rec.attended_at, count: 0 };
    acc[rec.attended_at].count += 1;
    return acc;
  }, {}));

  // Render UI (tabs, tables, modals, etc.)
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Membership Management</h1>
      {/* Calculate dashboard widget data */}
      {/* End of dashboard widget data calculation */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{totalAttendanceThisMonth}</div>
          <div className="text-gray-700 font-medium">Attendance This Month</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <div className="text-2xl font-bold text-green-600 mb-2">{mostActiveSection}</div>
          <div className="text-gray-700 font-medium">Most Active Section</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <div className="text-2xl font-bold text-purple-600 mb-2">{topAttendingMember}</div>
          <div className="text-gray-700 font-medium">Top Attending Member</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <div className="text-2xl font-bold text-orange-600 mb-2">{attendanceGrowth === 'N/A' ? 'N/A' : `${attendanceGrowth}%`}</div>
          <div className="text-gray-700 font-medium">Attendance Growth</div>
        </div>
      </div>
      {/* Replace the tab bar with a flex row of styled buttons */}
      <div className="flex space-x-2 mb-6">
        <button
          className={`px-4 py-2 rounded-t font-semibold transition ${activeTab === 'members' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          onClick={() => setActiveTab('members')}
        >
          Members
        </button>
        <button
          className={`px-4 py-2 rounded-t font-semibold transition ${activeTab === 'visitors' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          onClick={() => setActiveTab('visitors')}
        >
          Visitors
        </button>
        <button
          className={`px-4 py-2 rounded-t font-semibold transition ${activeTab === 'attendance' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          onClick={() => setActiveTab('attendance')}
        >
          Attendance
        </button>
      </div>

      {activeTab === 'members' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Church Members</h2>
            <button onClick={() => setShowAddMember(true)} className="btn-primary">Add New Member</button>
          </div>
          <div className="card">
            <div className="overflow-x-auto">
              {members.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No members found. Click "Add New Member" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Home</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date of Birth</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {members.map((member) => (
                      <tr key={member.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{member.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.phone || member.user_phone || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.joinDate ? new Date(member.joinDate).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }) : member.join_date ? new Date(member.join_date).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.status}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.home || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.date_of_birth ? new Date(member.date_of_birth).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.gender || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <a
                            href={`mailto:${member.email}`}
                            className="text-green-600 hover:text-green-900 mr-3"
                            title="Email"
                          >Contact</a>
                          <a
                            href={`tel:${member.phone || member.user_phone || ''}`}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                            title="Call"
                          >Call</a>
                          <button
                            onClick={() => {
                              setEditMemberData({
                                id: member.id,
                                name: member.name,
                                email: member.email,
                                phone: member.phone || member.user_phone || '',
                                home: member.home || '',
                                status: member.status || 'Active',
                                date_of_birth: member.date_of_birth || '',
                                gender: member.gender || '',
                              });
                              setError("");
                              setShowEditMember(true);
                            }}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                          >Edit</button>
                          <button
                            onClick={() => handleDeleteMember(member.id)}
                            className="text-red-600 hover:text-red-900"
                          >Delete</button>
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

      {activeTab === 'visitors' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Visitors</h2>
            <button onClick={() => setShowAddVisitor(true)} className="btn-primary">Add New Visitor</button>
          </div>
          <div className="card">
            <div className="overflow-x-auto">
              {visitors.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No visitors found. Click "Add New Visitor" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date of Birth</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {visitors.map((visitor) => (
                      <tr key={visitor.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{visitor.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.phone}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.visit_date ? new Date(visitor.visit_date).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.notes}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.date_of_birth ? new Date(visitor.date_of_birth).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{visitor.gender || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleConvertVisitorFromVisitors(visitor.id)}
                            className="text-green-600 hover:text-green-900 mr-3"
                          >
                            Convert
                          </button>
                          <button
                            onClick={() => handleDeleteVisitor(visitor.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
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

      {activeTab === 'attendance' && (
        <div>
          {/* Member attendance marking table */}
          <div className="mb-6">
            <div className="flex gap-4 mb-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} className="input-field" min={new Date().toISOString().split('T')[0]} max={new Date().toISOString().split('T')[0]} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                <input type="text" value={attendanceSection} onChange={e => setAttendanceSection(e.target.value)} className="input-field" placeholder="e.g. Youth, Choir, Main" />
              </div>
              <button
                onClick={() => {
                  setAttendanceRecords(members.map(m => ({ member_id: m.id, attended: false, notes: '' })));
                }}
                className="btn-secondary mt-6"
              >Reset</button>
            </div>
            {/* Only show member table if date and section are selected */}
            {attendanceDate && attendanceSection && (
              <div className="card mb-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Present</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Home</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {attendanceRecords.map((rec, idx) => {
                        const member = members.find(m => m.id === rec.member_id);
                        return (
                          <tr key={rec.member_id}>
                            <td className="px-4 py-2"><input type="checkbox" checked={rec.attended} onChange={e => {
                              const updated = [...attendanceRecords];
                              updated[idx].attended = e.target.checked;
                              setAttendanceRecords(updated);
                            }} /></td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{member?.name}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{member?.home || 'N/A'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{member?.phone || member?.user_phone || 'N/A'}</td>
                            <td className="px-4 py-2"><input type="text" value={rec.notes} onChange={e => {
                              const updated = [...attendanceRecords];
                              updated[idx].notes = e.target.value;
                              setAttendanceRecords(updated);
                            }} className="input-field" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <button
                  className="btn-primary mt-4"
                  onClick={async () => {
                    if (!attendanceDate || !attendanceSection) {
                      setError('Please select a date and section.');
                      return;
                    }
                    const key = uuidv4();
                    try {
                      await Promise.all(attendanceRecords.filter(r => r.attended).map(r =>
                        fetch('/api/attendance', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                          },
                          body: JSON.stringify({
                            member_id: r.member_id,
                            attended_at: attendanceDate,
                            section: attendanceSection,
                            notes: r.notes,
                            attendance_key: key
                          })
                        })
                      ));
                      fetchAll();
                      setAttendanceDate('');
                      setAttendanceSection('');
                      setAttendanceRecords(members.map(m => ({ member_id: m.id, attended: false, notes: '' })));
                      setError(null);
                    } catch (err) {
                      setError('Failed to record attendance');
                    }
                  }}
                >Record Attendance</button>
              </div>
            )}
          </div>
          {/* Filters and charts */}
          <div className="flex flex-wrap gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Date Range:</label>
              <div className="flex gap-2">
                <input type="date" value={dateRange.start} onChange={e => setDateRange({ ...dateRange, start: e.target.value })} className="input-field" />
                <span className="mx-1">to</span>
                <input type="date" value={dateRange.end} onChange={e => setDateRange({ ...dateRange, end: e.target.value })} className="input-field" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Sections (comma-separated):</label>
              <input type="text" value={multiSection} onChange={e => setMultiSection(e.target.value)} className="input-field w-48" placeholder="e.g. Youth,Choir" />
            </div>
            <button className="btn-primary mt-6" onClick={handleAdvancedFilter}>Apply Filters</button>
            <button className="btn-secondary mt-6" onClick={() => {
              setDateRange({ start: '', end: '' });
              setMultiSection('');
              setFilteredAttendance(attendance);
            }}>Clear</button>
          </div>
          <div className="card">
            <div className="overflow-x-auto">
              <div className="flex items-center mb-4">
                <label className="mr-2 text-sm font-medium text-gray-700">Filter by Section:</label>
                <input type="text" value={attendanceSectionFilter} onChange={async e => {
                  setAttendanceSectionFilter(e.target.value);
                  if (e.target.value) {
                    const res = await fetch(`/api/attendance/section?section=${encodeURIComponent(e.target.value)}`, {
                      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                    });
                    const data = await res.json();
                    setFilteredAttendance(data);
                  } else {
                    setFilteredAttendance(attendance);
                  }
                }} className="input-field w-48" placeholder="e.g. Youth, Choir" />
                <button className="btn-secondary ml-2" onClick={() => {
                  setAttendanceSectionFilter('');
                  setFilteredAttendance(attendance);
                }}>Clear</button>
                <button className="btn-primary ml-4" onClick={exportAttendanceToCSV}>Export to CSV</button>
              </div>
              {filteredAttendance.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No attendance records found for this section.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAttendance.map((record) => {
                      const member = members.find(m => m.id === record.member_id);
                      return (
                        <tr key={record.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{member?.name || record.member_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.attended_at}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.section}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.notes}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            {/* Export Attendance by Date Chart Data */}
            {attendanceChartData.length > 0 && (
              <button className="btn-secondary mb-2" onClick={() => exportChartData(attendanceChartData, 'attendance_by_date.csv', ['date', 'count'])}>Export Attendance by Date (CSV)</button>
            )}
            {/* Per member filter */}
            <div className="flex items-center mb-4">
              <label className="mr-2 text-sm font-medium text-gray-700">Filter by Member:</label>
              <select value={selectedMember} onChange={async e => {
                setSelectedMember(e.target.value);
                if (e.target.value) {
                  const res = await fetch(`/api/attendance/member/${e.target.value}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                  });
                  setFilteredAttendance(await res.json());
                } else {
                  setFilteredAttendance(attendance);
                }
              }} className="input-field w-48">
                <option value="">All Members</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            {/* Attendance by section (bar chart) */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-2">Attendance by Section (Bar)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={sectionChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="section" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Attendance by Section (Pie)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieData} dataKey="count" nameKey="section" cx="50%" cy="50%" outerRadius={80} label>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* Export Attendance by Section Chart Data */}
            {sectionChartData.length > 0 && (
              <button className="btn-secondary mb-2 ml-4" onClick={() => exportChartData(sectionChartData, 'attendance_by_section.csv', ['section', 'count'])}>Export Attendance by Section (CSV)</button>
            )}
            {filteredAttendance.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold mb-2">Attendance per Member (Bar)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={memberChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {/* Export Attendance per Member Chart Data */}
            {memberChartData.length > 0 && (
              <button className="btn-secondary mb-2 ml-4" onClick={() => exportChartData(memberChartData, 'attendance_per_member.csv', ['name', 'count'])}>Export Attendance per Member (CSV)</button>
            )}
            {filteredAttendance.length > 0 && stackedBarData.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold mb-2">Stacked Attendance by Section Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stackedBarData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    {allSections.map((section, idx) => (
                      <Bar key={section} dataKey={section} stackId="a" fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {filteredAttendance.length > 0 && pieData.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold mb-2">Attendance by Section (Donut)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pieData} dataKey="count" nameKey="section" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-donut-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-2xl p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
              onClick={() => setShowAddMember(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <div className="flex flex-col items-center mb-6">
              <div className="text-5xl mb-2">👤</div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Add New Member</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in the details below to add a new church member.</p>
            </div>
            <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Email Address <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  placeholder="e.g. johndoe@email.com"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  placeholder="e.g. 0700 000000"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Home Address</label>
                <input
                  type="text"
                  value={newMember.home}
                  onChange={(e) => setNewMember({ ...newMember, home: e.target.value })}
                  placeholder="e.g. 123 Main St, City"
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Join Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  value={newMember.joinDate}
                  onChange={(e) => setNewMember({ ...newMember, joinDate: e.target.value })}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Status</label>
                <select
                  value={newMember.status}
                  onChange={(e) => setNewMember({ ...newMember, status: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={newMember.date_of_birth}
                  onChange={e => setNewMember({ ...newMember, date_of_birth: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Gender</label>
                <select
                  value={newMember.gender}
                  onChange={e => setNewMember({ ...newMember, gender: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2 flex gap-4 mt-6">
                <button type="submit" className="btn-primary flex-1 py-3 text-lg">Add Member</button>
                <button type="button" onClick={() => setShowAddMember(false)} className="btn-secondary flex-1 py-3 text-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddVisitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-lg p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
              onClick={() => setShowAddVisitor(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <div className="flex flex-col items-center mb-6">
              <div className="text-5xl mb-2">👥</div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Add New Visitor</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in the details below to add a new visitor record.</p>
            </div>
            <form onSubmit={handleAddVisitor} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Visitor Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={newVisitor.name || ''}
                  onChange={(e) => setNewVisitor({ ...newVisitor, name: e.target.value })}
                  placeholder="e.g. Masereka Joed"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={newVisitor.email || ''}
                  onChange={(e) => setNewVisitor({ ...newVisitor, email: e.target.value })}
                  placeholder="e.g. visitor@email.com"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  value={newVisitor.phone || ''}
                  onChange={(e) => setNewVisitor({ ...newVisitor, phone: e.target.value })}
                  placeholder="e.g. 0700 000000"
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Visit Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  value={newVisitor.visit_date}
                  onChange={(e) => setNewVisitor({ ...newVisitor, visit_date: e.target.value })}
                  className="input-field w-full"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Notes</label>
                <textarea
                  value={newVisitor.notes}
                  onChange={(e) => setNewVisitor({ ...newVisitor, notes: e.target.value })}
                  placeholder="Any additional notes about the visitor..."
                  className="input-field w-full min-h-[80px]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={newVisitor.date_of_birth}
                  onChange={e => setNewVisitor({ ...newVisitor, date_of_birth: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Gender</label>
                <select
                  value={newVisitor.gender}
                  onChange={e => setNewVisitor({ ...newVisitor, gender: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex gap-4 mt-6">
                <button type="submit" className="btn-primary flex-1 py-3 text-lg">Add Visitor</button>
                <button type="button" onClick={() => setShowAddVisitor(false)} className="btn-secondary flex-1 py-3 text-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRecordAttendance && (
        <div className="modal">
          <div className="modal-content">
            <h2>Record Attendance</h2>
            <form onSubmit={handleRecordAttendance}>
              <div className="form-group">
                <label>Member ID:</label>
                <input type="text" value={newAttendance.member_id} onChange={(e) => setNewAttendance({ ...newAttendance, member_id: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Attendance Date:</label>
                <input type="date" value={newAttendance.attended_at} onChange={(e) => setNewAttendance({ ...newAttendance, attended_at: e.target.value })} min={new Date().toISOString().split('T')[0]} max={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label>Notes:</label>
                <textarea value={newAttendance.notes} onChange={(e) => setNewAttendance({ ...newAttendance, notes: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary">Record Attendance</button>
              <button type="button" onClick={() => setShowRecordAttendance(false)} className="btn-secondary">Cancel</button>
            </form>
          </div>
        </div>
      )}

      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-lg p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
              onClick={() => setShowHistoryModal(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4">Attendance History for {historyMember?.name}</h2>
            {historyRecords.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No attendance records found for this member.</div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {historyRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{rec.attended_at}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{rec.section}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{rec.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="mt-4">
              <h3 className="font-semibold text-lg mb-2">Volunteer History</h3>
              {volunteerHistory.length === 0 ? (
                <div className="text-gray-500">No volunteer records found for this member.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr>
                      <th className="px-2 py-1 text-left">Role</th>
                      <th className="px-2 py-1 text-left">Events</th>
                      <th className="px-2 py-1 text-left">Availability</th>
                      <th className="px-2 py-1 text-left">Phone</th>
                      <th className="px-2 py-1 text-left">History</th>
                    </tr>
                  </thead>
                  <tbody>
                    {volunteerHistory.map(v => (
                      <tr key={v.id}>
                        <td className="px-2 py-1">{v.role}</td>
                        <td className="px-2 py-1">{v.events}</td>
                        <td className="px-2 py-1">{v.availability}</td>
                        <td className="px-2 py-1">{v.phone}</td>
                        <td className="px-2 py-1">{v.history}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {showEditMember && editMemberData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-2xl p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
              onClick={() => setShowEditMember(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <div className="flex flex-col items-center mb-6">
              <div className="text-5xl mb-2">👤</div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Edit Member</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Update the details below and save changes.</p>
            </div>
            {error && <div className="text-red-600 mb-4 text-center">{error}</div>}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await handleEditMember(editMemberData.id, editMemberData);
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={editMemberData.name}
                  onChange={e => setEditMemberData({ ...editMemberData, name: e.target.value })}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Email Address <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={editMemberData.email}
                  onChange={e => setEditMemberData({ ...editMemberData, email: e.target.value })}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  value={editMemberData.phone}
                  onChange={e => setEditMemberData({ ...editMemberData, phone: e.target.value })}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Home Address</label>
                <input
                  type="text"
                  value={editMemberData.home || ''}
                  onChange={e => setEditMemberData({ ...editMemberData, home: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Status</label>
                <select
                  value={editMemberData.status}
                  onChange={e => setEditMemberData({ ...editMemberData, status: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={editMemberData?.date_of_birth || ''}
                  onChange={e => setEditMemberData({ ...editMemberData, date_of_birth: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Gender</label>
                <select
                  value={editMemberData?.gender || ''}
                  onChange={e => setEditMemberData({ ...editMemberData, gender: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2 flex gap-4 mt-6">
                <button type="submit" className="btn-primary flex-1 py-3 text-lg">Save Changes</button>
                <button type="button" onClick={() => setShowEditMember(false)} className="btn-secondary flex-1 py-3 text-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
} 