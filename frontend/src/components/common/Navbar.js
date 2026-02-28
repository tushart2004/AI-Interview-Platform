import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/authSlice';
import { toggleTheme } from '../../redux/themeSlice';
import { FiUser, FiLogOut, FiMenu, FiX, FiSun, FiMoon } from 'react-icons/fi';
import { useState } from 'react';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { mode } = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  const navLinks = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/interview/setup', label: 'Start Interview' },
        { to: '/analytics', label: 'Analytics' },
        { to: '/history', label: 'History' },
      ]
    : [];

  // Add role-specific links
  if (user?.role === 'admin') {
    navLinks.push({ to: '/admin', label: 'Admin' });
  }
  if (user?.role === 'recruiter') {
    navLinks.push({ to: '/recruiter', label: 'Recruiter Panel' });
  }

  return (
    <nav className="bg-gray-900 dark:bg-gray-950 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              InterviewPrep
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}

            {/* Theme Toggle Button */}
            {/*<button
              onClick={handleThemeToggle}
              className="text-gray-300 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700"
              aria-label="Toggle theme"
            >
              {mode === 'light' ? <FiMoon className="w-5 h-5" /> : <FiSun className="w-5 h-5" />}
            </button>*/}

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 text-gray-300 hover:text-white"
                >
                  <FiUser className="w-4 h-4" />
                  <span className="text-sm">{user?.name?.split(' ')[0]}</span>
                  {user?.level && (
                    <span className="bg-purple-600 text-xs px-2 py-0.5 rounded-full">
                      Lv.{user.level}
                    </span>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-400 transition-colors"
                >
                  <FiLogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-gray-300"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 dark:hover:bg-gray-700 rounded"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            {/* Theme Toggle in Mobile Menu */}
            <button
              onClick={handleThemeToggle}
              className="flex items-center space-x-2 w-full px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 dark:hover:bg-gray-700 rounded"
            >
              {mode === 'light' ? (
                <>
                  <FiMoon className="w-4 h-4" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <FiSun className="w-4 h-4" />
                  <span>Light Mode</span>
                </>
              )}
            </button>

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 dark:hover:bg-gray-700 rounded" onClick={() => setMobileOpen(false)}>
                  Profile
                </Link>
                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-red-400 hover:bg-gray-800 dark:hover:bg-gray-700 rounded">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-3 py-2 text-gray-300" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="block px-3 py-2 text-blue-400" onClick={() => setMobileOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
