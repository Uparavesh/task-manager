import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  PlusCircle,
  LogOut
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
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Add Task', path: '/add-task', icon: PlusCircle }
  ];

  const isActive = (item) => {
    return location.pathname === item.path;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-colors duration-200">
      {/* Logo Section */}
      <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-gray-850">
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
            Task Manager
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col justify-between">
        {/* Menu Section */}
        <div className="space-y-1.5">
          <span className="block px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Navigation
          </span>
          <nav className="space-y-1.5">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={toggleSidebar}
                className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive(item)
                    ? 'bg-indigo-650 text-white shadow-md shadow-indigo-650/10'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/40'
                }`}
              >
                <item.icon className={`h-5 w-5 mr-3 shrink-0 ${isActive(item) ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Logout Section at the Bottom */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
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
