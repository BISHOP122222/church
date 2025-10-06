import Sidebar from './Sidebar'
import ThemeToggle from './ThemeToggle'
import { Outlet } from 'react-router-dom'

export default function MainLayout({ activeModule, setActiveModule, currentTime }) {
  return (
    <div className="flex h-screen">
      <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />
      <div className="flex-1 overflow-auto">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <div className="px-6 sm:px-10 lg:px-16">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
                  St Peter's Church Of Uganda
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500 dark:text-gray-300 font-mono">
                  {currentTime}
                </span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </nav>
        <main className="flex-1 flex justify-center items-start">
          <div className="w-full max-w-7xl px-6 py-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
} 