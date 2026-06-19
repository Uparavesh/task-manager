import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  CheckSquare, 
  Calendar, 
  FileText, 
  BarChart3, 
  Bell, 
  Users, 
  Settings, 
  LifeBuoy, 
  Flag, 
  LogOut,
  Clock
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'My Task', path: '/', icon: CheckSquare },
    { name: 'Calendar', path: '#calendar', icon: Calendar, isMock: true },
    { name: 'Document', path: '#document', icon: FileText, isMock: true },
    { name: 'Progress', path: '#progress', icon: BarChart3, isMock: true },
    { name: 'Notification', path: '#notifications', icon: Bell, isMock: true },
    { name: 'Members', path: '#members', icon: Users, isMock: true }
  ];

  const generalItems = [
    { name: 'Settings', path: '#settings', icon: Settings, isMock: true },
    { name: 'Support', path: '#support', icon: LifeBuoy, isMock: true },
    { name: 'Report', path: '#report', icon: Flag, isMock: true }
  ];

  const isActive = (item) => {
    if (item.isMock) return false;
    return location.pathname === item.path;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-colors duration-200">
      {/* Logo Section */}
      <div className="h-16 flex items-center px-6 border-b border-gray-150 dark:border-gray-850">
        <Link to="/" className="flex items-center space-x-2.5">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <span className="text-xl font-bold tracking-wider text-gray-900 dark:text-white flex items-center">
            T<span className="text-indigo-600 dark:text-indigo-400">A</span>SK
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7">
        {/* Menu Section */}
        <div>
          <span className="block px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Menu
          </span>
          <nav className="space-y-1.5">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.isMock ? '#' : item.path}
                onClick={item.isMock ? (e) => e.preventDefault() : toggleSidebar}
                className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive(item)
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-650/10'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/40'
                }`}
              >
                <item.icon className={`h-5 w-5 mr-3 shrink-0 ${isActive(item) ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* General Section */}
        <div>
          <span className="block px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            General
          </span>
          <nav className="space-y-1.5">
            {generalItems.map((item) => (
              <Link
                key={item.name}
                to="#"
                onClick={(e) => e.preventDefault()}
                className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-all"
              >
                <item.icon className="h-5 w-5 mr-3 text-gray-400 dark:text-gray-500 shrink-0" />
                {item.name}
              </Link>
            ))}
            
            {/* Logout Button */}
            <button
              onClick={() => {
                handleLogout();
                toggleSidebar();
              }}
              className="w-full flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
            >
              <LogOut className="h-5 w-5 mr-3 shrink-0" />
              Log out
            </button>
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 h-full shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Mobile Drawer */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out md:hidden`}>
        <SidebarContent />
      </div>
    </>
  );
};

export default Sidebar;
