import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, CheckSquare, User, LogOut, Video } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-violet-500/10 px-6 py-4 flex items-center justify-between backdrop-blur-md">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:opacity-90">
        <div className="p-2 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-lg shadow-lg shadow-violet-500/20 text-white">
          <Video className="w-5 h-5" />
        </div>
        <span>
          Brief<span className="text-violet-400">AI</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div className="flex items-center gap-6">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive
                ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive
                ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`
          }
        >
          <CheckSquare className="w-4 h-4" />
          <span>Tasks</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive
                ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`
          }
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </NavLink>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-sm font-semibold text-slate-200">{user.name}</span>
          <span className="text-xs text-slate-400">{user.email}</span>
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-red-500/20 bg-red-950/20 text-red-400 hover:bg-red-900/30 hover:border-red-500/40 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
