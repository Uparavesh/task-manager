import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, Search, Bell, Sun, Moon, HelpCircle } from 'lucide-react';

const Header = ({ toggleSidebar, searchVal, handleSearchValChange }) => {
  const { user, theme, toggleTheme } = useAuth();

  return (
    <header className="h-20 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 transition-colors duration-200 shrink-0">
      
      {/* Left side: Mobile Menu Button + Title/Greeting */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 rounded-lg md:hidden transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
            Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">
            Hello, {user ? user.username : 'User'}!
          </p>
        </div>
      </div>

      {/* Middle side: Reference Photo Search Bar */}
      <div className="hidden md:flex items-center relative max-w-md w-full mx-8">
        <div className="relative w-full flex items-center bg-gray-800 dark:bg-gray-950 rounded-full overflow-hidden shadow-inner pl-4 pr-1.5 py-1">
          <input
            type="text"
            placeholder="Search..."
            value={searchVal || ''}
            onChange={handleSearchValChange || (() => {})}
            className="w-full bg-transparent border-none text-white text-sm focus:outline-none focus:ring-0 placeholder-gray-400"
          />
          <button className="flex items-center justify-center bg-indigo-650 hover:bg-indigo-700 text-white rounded-full p-2.5 shadow transition-all duration-150 shrink-0">
            <Search className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right side: Actions & User Info */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Help Icon */}
        <button className="hidden sm:block p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
          <HelpCircle className="h-5 w-5" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notification Bell */}
        <button className="relative p-2 text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-650 rounded-full ring-2 ring-white dark:ring-gray-900"></span>
        </button>

        {/* Profile Image & Name */}
        <div className="flex items-center space-x-3 border-l border-gray-200 dark:border-gray-800 pl-4">
          <div className="relative shrink-0">
            <img
              src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${user ? user.username : 'Ronny'}`}
              alt="User profile avatar"
              className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-gray-900"></span>
          </div>
          <div className="hidden lg:block text-left">
            <span className="block text-sm font-semibold text-gray-800 dark:text-gray-200 leading-none">
              {user ? user.username : 'Guest'}
            </span>
            <span className="block text-xxs text-gray-400 dark:text-gray-500 font-semibold mt-0.5 uppercase tracking-wider">
              Task Manager
            </span>
          </div>
        </div>
      </div>

    </header>
  );
};

export default Header;
