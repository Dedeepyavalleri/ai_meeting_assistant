import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Calendar, Key } from 'lucide-react';

const Profile = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold text-white mb-8 tracking-tight">Your Profile</h1>
      
      <div className="glass-panel rounded-2xl border border-violet-500/10 p-8 flex flex-col md:flex-row items-center md:items-start gap-8">
        {/* Avatar Placeholder */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-violet-500/25 shrink-0">
          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>

        {/* User details */}
        <div className="flex-1 w-full space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <p className="text-sm text-slate-400">BriefAI Registered Member</p>
          </div>

          <div className="border-t border-slate-800 my-4"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-xl text-violet-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">NAME</p>
                <p className="text-sm font-semibold text-slate-200">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-xl text-violet-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">EMAIL ADDRESS</p>
                <p className="text-sm font-semibold text-slate-200">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-xl text-violet-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">JOINED DATE</p>
                <p className="text-sm font-semibold text-slate-200">
                  {user.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) 
                    : 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-xl text-violet-400">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">ACCOUNT ID</p>
                <p className="text-sm font-semibold text-slate-200 truncate max-w-[200px]" title={user.id || user._id}>
                  {user.id || user._id}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
