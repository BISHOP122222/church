import { useAuth } from '../context/AuthContext'

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const profile = {
    name: user?.name || '',
    position: user?.position || '',
    branch: user?.branch || '',
    empNumber: user?.empNumber || '',
    department: user?.department || '',
    phone: user?.phone || '',
    email: user?.email || '',
  };
  const contact = {
    name: user?.contact_name || '',
    telephone: user?.contact_phone || '',
  };
  const activities = [
    { label: 'Tasks', value: '0/0', icon: (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-purple-200"><svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M9 9h6M9 13h6" /></svg></span>
    ) },
    { label: 'Goals', value: '0/0', icon: (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-green-200"><svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" /></svg></span>
    ) },
    { label: 'Pending', value: '0/0', icon: (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-200"><svg className="w-5 h-5 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M8 9h8M8 13h6" /></svg></span>
    ) },
    { label: 'Late', value: '0/0', icon: (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-200"><svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M15 12h2M7 12h2" /></svg></span>
    ) },
  ]
  const stats = [
    { label: 'Leave Balance', value: '9.04', bg: 'bg-purple-500', text: 'text-white' },
    { label: 'Leave Days Taken', value: '0', bg: 'bg-green-500', text: 'text-white' },
    { label: 'Tenure', value: '5 Years', bg: 'bg-yellow-400', text: 'text-gray-900' },
    { label: 'Time Served on Permanent', value: '0', bg: 'bg-blue-200', text: 'text-gray-900' },
    { label: 'Skills', value: '', bg: 'bg-gray-200', text: 'text-gray-900' },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Profile Card */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <span className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-200 text-5xl">
              <svg className="w-16 h-16 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="6" />
                <path d="M4 20c0-4 8-4 8-4s8 0 8 4v1H4v-1z" />
              </svg>
            </span>
          </div>
          {/* Info */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <div className="text-2xl font-bold text-gray-900">{profile.name}</div>
                <div className="text-sm text-gray-500">Position: {profile.position}</div>
              </div>
              <div className="text-sm text-gray-500">
                Branch: {profile.branch} <br />
                EmpNumber: {profile.empNumber} <br />
                Department: {profile.department} <br />
                Phone: {profile.phone} <br />
                Email: {profile.email}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Contact & Activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Person Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="font-semibold text-gray-900 mb-2">Contact Person</div>
          <div className="text-sm text-gray-700">Name: <span className="font-medium">{contact.name}</span></div>
          <div className="text-sm text-gray-700">Telephone: <span className="font-medium">{contact.telephone}</span></div>
        </div>
        {/* Activities Overview Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="font-semibold text-gray-900 mb-2">Activities Overview</div>
          <div className="text-sm text-gray-700 mb-4">Your Recent Activities And Ongoing Tasks</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {activities.map((a) => (
              <div key={a.label} className="flex flex-col items-center">
                <div className="mb-1">{a.icon}</div>
                <div className="text-xs text-gray-500">{a.label}</div>
                <div className="font-semibold text-gray-900">{a.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Stat Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className={`rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center ${stat.bg}`}>
            <div className={`text-2xl font-bold mb-1 ${stat.text}`}>{stat.value}</div>
            <div className={`text-xs text-gray-100 text-center ${stat.text}`}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
} 