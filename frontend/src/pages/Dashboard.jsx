import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AudioUpload from '../components/AudioUpload';
import { Video, CheckSquare, Clock, Search, ArrowRight, FileText, Calendar } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState({ totalMeetings: 0, pendingTasks: 0, completedTasks: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMeetings = async (search = '') => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const meetingsRes = await axios.get(`${apiUrl}/api/meetings${search ? `?search=${search}` : ''}`);
      setMeetings(meetingsRes.data);
    } catch (err) {
      console.error('Error fetching meetings:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const meetingsRes = await axios.get(`${apiUrl}/api/meetings`);
      const tasksRes = await axios.get(`${apiUrl}/api/tasks`);
      
      const pending = tasksRes.data.filter(t => t.status === 'Pending').length;
      const completed = tasksRes.data.filter(t => t.status === 'Completed').length;

      setStats({
        totalMeetings: meetingsRes.data.length,
        pendingTasks: pending,
        completedTasks: completed
      });
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    }
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      await Promise.all([fetchMeetings(), fetchStats()]);
      setLoading(false);
    };
    loadDashboardData();
  }, []);

  const handleUploadSuccess = (newMeeting) => {
    setMeetings(prev => [newMeeting, ...prev]);
    fetchStats();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMeetings(searchQuery);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (e.target.value === '') {
      fetchMeetings('');
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-slate-400 mt-1 font-medium">Here is a quick overview of your meeting notes and action items.</p>
        </div>
      </div>

      {/* Stats Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Meetings</p>
            <h3 className="text-3xl font-bold text-white">{stats.totalMeetings}</h3>
          </div>
          <div className="p-3 bg-violet-600/10 rounded-xl text-violet-400">
            <Video className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Tasks</p>
            <h3 className="text-3xl font-bold text-white">{stats.pendingTasks}</h3>
          </div>
          <div className="p-3 bg-amber-600/10 rounded-xl text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Tasks</p>
            <h3 className="text-3xl font-bold text-white">{stats.completedTasks}</h3>
          </div>
          <div className="p-3 bg-emerald-600/10 rounded-xl text-emerald-400">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <AudioUpload onUploadSuccess={handleUploadSuccess} />
        </div>

        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-white">Your Meetings</h2>
            
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-xs w-full">
              <input
                type="text"
                placeholder="Search meetings or transcripts..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-slate-950/60 border border-slate-800 text-white rounded-xl py-2.5 pl-9 pr-4 text-xs outline-none focus:border-violet-500/50 transition-all focus:bg-slate-900"
              />
              <Search className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-500" />
            </form>
          </div>

          {/* Meetings Listing */}
          {loading ? (
            <div className="glass-panel rounded-2xl p-12 flex items-center justify-center flex-1">
              <div className="w-8 h-8 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin"></div>
            </div>
          ) : meetings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 overflow-y-auto max-h-[500px] pr-2">
              {meetings.map((meeting) => (
                <div
                  key={meeting._id}
                  onClick={() => navigate(`/meetings/${meeting._id}`)}
                  className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center justify-between cursor-pointer border border-violet-500/5 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-violet-600/10 rounded-xl text-violet-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-semibold text-white group-hover:text-violet-400 transition-colors">
                        {meeting.title}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(meeting.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                        <span>•</span>
                        <span>{meeting.transcript ? 'AI Transcribed' : 'No transcript'}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 flex flex-col items-center justify-center text-center flex-1">
              <FileText className="w-12 h-12 text-slate-600 mb-3" />
              <h3 className="font-bold text-white text-lg">No meetings found</h3>
              <p className="text-slate-500 text-sm max-w-sm mt-1">
                {searchQuery ? 'Try matching another search phrase or title' : 'Upload your first meeting recording on the left to begin transcription and notes extraction'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
