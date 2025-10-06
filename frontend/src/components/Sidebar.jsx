import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Sidebar({ activeModule, onModuleChange }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth();

  // Only show admin modules if user is admin
  const isAdmin = user?.role === 'admin';

  const modules = [
    { id: 'dashboard', name: 'Dashboard', icon: '🏠', path: '/dashboard' },
    { id: 'membership', name: 'Membership', icon: '👥', path: '/membership' },
    { id: 'finance', name: 'Finance', icon: '💰', path: '/finance' },
    { id: 'events', name: 'Events', icon: '📅', path: '/events' },
    { id: 'communication', name: 'Communication', icon: '📢', path: '/communication' },
    { id: 'pastoral', name: 'Pastoral', icon: '🙏', path: '/pastoral' },
    ...(isAdmin ? [{ id: 'reports', name: 'Reports', icon: '📊', path: '/reports' }] : []),
    ...(isAdmin ? [{ id: 'user-accounts', name: 'User Accounts', icon: '👤', path: '/user-accounts' }] : []),
    { id: 'church-info', name: 'Church Info', icon: '⛪', path: '/church-info' },
    { id: 'settings', name: 'Settings', icon: '⚙️', path: '/settings' },
  ]

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return 'A';
    return name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();
  }

  return (
    <div className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white transition-colors duration-200">Church Admin</h2>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors duration-200"
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>
      </div>
      
      <nav className="mt-4">
        <ul className="space-y-1">
          {modules.map((module) => (
            <li key={module.id}>
              <button
                onClick={() => { onModuleChange(module.id); navigate(module.path); }}
                className={`w-full flex items-center px-4 py-3 text-left transition-colors duration-200 ${
                  activeModule === module.id
                    ? 'bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300 border-r-2 border-primary-600 dark:border-primary-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <span className="text-xl mr-3">{module.icon}</span>
                {!isCollapsed && (
                  <span className="font-medium">{module.name}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      {!isCollapsed && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 transition-colors duration-200">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                {getInitials(user?.name)}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-200">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-200">{user?.email || ''}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 