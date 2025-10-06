import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [totalMembers, setTotalMembers] = useState(0)
  const [attendance, setAttendance] = useState(0)
  const [totalGiving, setTotalGiving] = useState(0)
  const [activeEvents, setActiveEvents] = useState(0)
  const [recentActivities, setRecentActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [financeStats, setFinanceStats] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      // Fetch members
      const resMembers = await fetch('/api/members', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const members = await resMembers.json()
      setTotalMembers(members.length)

      // Fetch attendance (this week)
      const resAttendance = await fetch('/api/attendance?week=current', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const attendanceData = await resAttendance.json()
      setAttendance(attendanceData.count || 0)

      // Fetch enhanced finance stats
      const resFinance = await fetch('/api/finance/stats', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const finance = await resFinance.json()
      setFinanceStats(finance)
      const total = (Number(finance.total_monetary) || 0) + (Number(finance.total_inkind_value) || 0) + (Number(finance.total_tithes_offerings) || 0);
      setTotalGiving(total)

      // Fetch events
      const resEvents = await fetch('/api/events', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      const events = await resEvents.json()
      setActiveEvents(events.filter(e => e.status === 'Active' || e.status === 'Confirmed').length)

      // Fetch recent activities (latest members, donations, events, prayer requests)
      const [recentMembers, recentDonations, recentInKind, recentTithes] = await Promise.all([
        fetch('/api/members?limit=5', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance?limit=5', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/in-kind?limit=5', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/tithes-offerings?limit=5', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      ])

      const activities = []
      
      // Add recent members
      if (recentMembers.ok) {
        const members = await recentMembers.json()
        members.forEach(member => {
          activities.push({
            id: `member-${member.id}`,
            type: 'member',
            title: 'New Member Joined',
            description: `${member.name} joined the church`,
            date: member.join_date,
            icon: '👤'
          })
        })
      }

      // Add recent monetary donations
      if (recentDonations.ok) {
        const donations = await recentDonations.json()
        donations.forEach(donation => {
          activities.push({
            id: `donation-${donation.id}`,
            type: 'donation',
            title: 'Monetary Donation',
            description: `${donation.is_anonymous ? 'Anonymous' : donation.donor_name} donated UGX ${Number(donation.amount).toLocaleString()}`,
            date: donation.donation_date,
            icon: '💰'
          })
        })
      }

      // Add recent in-kind donations
      if (recentInKind.ok) {
        const inKind = await recentInKind.json()
        inKind.forEach(donation => {
          activities.push({
            id: `inkind-${donation.id}`,
            type: 'inkind',
            title: 'In-Kind Donation',
            description: `${donation.is_anonymous ? 'Anonymous' : donation.donor_name} donated ${donation.item_name}`,
            date: donation.received_date,
            icon: '📦'
          })
        })
      }

      // Add recent tithes and offerings
      if (recentTithes.ok) {
        const tithes = await recentTithes.json()
        tithes.forEach(record => {
          activities.push({
            id: `tithes-${record.id}`,
            type: 'tithes',
            title: 'Tithes & Offerings',
            description: `${record.is_anonymous ? 'Anonymous' : record.member_name} gave tithes and offerings`,
            date: record.service_date,
            icon: '⛪'
          })
        })
      }

      // Sort by date and take the most recent 10
      activities.sort((a, b) => new Date(b.date) - new Date(a.date))
      setRecentActivities(activities.slice(0, 10))

    } catch (err) {
      console.error('Error fetching stats:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    const num = Number(amount);
    return `UGX ${(isNaN(num) ? 0 : num).toLocaleString()}`;
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to your church management dashboard.</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-blue-100 text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Members</p>
              <p className="text-2xl font-semibold text-gray-900">{totalMembers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-green-100 text-green-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">This Week's Attendance</p>
              <p className="text-2xl font-semibold text-gray-900">{attendance}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-yellow-100 text-yellow-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Giving</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalGiving)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-purple-100 text-purple-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Events</p>
              <p className="text-2xl font-semibold text-gray-900">{activeEvents}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Overview</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Monetary Donations:</span>
              <span className="text-sm font-medium text-green-600">{formatCurrency(financeStats.total_monetary || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">In-Kind Value:</span>
              <span className="text-sm font-medium text-blue-600">{formatCurrency(financeStats.total_inkind_value || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Tithes & Offerings:</span>
              <span className="text-sm font-medium text-purple-600">{formatCurrency(financeStats.total_tithes_offerings || 0)}</span>
                </div>
            <hr className="my-2" />
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-900">Total:</span>
              <span className="text-sm font-bold text-gray-900">
                {formatCurrency(
                  (Number(financeStats.total_monetary) || 0) +
                  (Number(financeStats.total_inkind_value) || 0) +
                  (Number(financeStats.total_tithes_offerings) || 0)
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Counts</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Monetary Donations:</span>
              <span className="text-sm font-medium text-gray-900">{financeStats.monetary_count || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">In-Kind Items:</span>
              <span className="text-sm font-medium text-gray-900">{financeStats.inkind_count || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Tithes Records:</span>
              <span className="text-sm font-medium text-gray-900">{financeStats.tithes_count || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button 
              onClick={() => navigate('/finance')}
              className="w-full text-left p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              <div className="font-medium text-blue-900">Manage Finance</div>
              <div className="text-sm text-blue-700">Add donations, tithes, and track budget</div>
            </button>
            <button 
              onClick={() => navigate('/members')}
              className="w-full text-left p-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
            >
              <div className="font-medium text-green-900">Manage Members</div>
              <div className="text-sm text-green-700">View and update member information</div>
            </button>
            <button 
              onClick={() => navigate('/events')}
              className="w-full text-left p-3 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors"
            >
              <div className="font-medium text-purple-900">Manage Events</div>
              <div className="text-sm text-purple-700">Create and organize church events</div>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
        </div>
        <div className="p-6">
          {recentActivities.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No recent activities</p>
          ) : (
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3">
                  <div className="text-2xl">{activity.icon}</div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(activity.date).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 