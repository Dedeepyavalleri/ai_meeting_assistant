import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from 'axios';
import { CheckSquare, Square, Check, ExternalLink } from 'lucide-react';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('Pending'); // 'Pending' or 'Completed'

  const fetchTasks = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axiosInstance.get(`${apiUrl}/api/tasks`);
      setTasks(res.data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const toggleTaskStatus = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axiosInstance.put(`${apiUrl}/api/tasks/${taskId}`, { status: nextStatus });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: nextStatus } : t));
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const filteredTasks = tasks.filter(t => t.status === activeFilter);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Action Items</h1>
          <p className="text-slate-400 mt-1 font-medium">Manage and track tasks extracted across all meeting notes.</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveFilter('Pending')}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeFilter === 'Pending'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Pending Tasks ({tasks.filter(t => t.status === 'Pending').length})
        </button>
        <button
          onClick={() => setActiveFilter('Completed')}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeFilter === 'Completed'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Completed Tasks ({tasks.filter(t => t.status === 'Completed').length})
        </button>
      </div>

      {/* Tasks Listing */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin"></div>
        </div>
      ) : filteredTasks.length > 0 ? (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <div
              key={task._id}
              className={`glass-panel p-5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                task.status === 'Completed'
                  ? 'border-slate-800/60 bg-slate-900/10 opacity-70'
                  : 'border-violet-500/5 hover:border-violet-500/20'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Complete Checkbox */}
                <button
                  onClick={() => toggleTaskStatus(task._id, task.status)}
                  className={`mt-1.5 w-5 h-5 rounded border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                    task.status === 'Completed'
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'border-slate-600 hover:border-violet-400 bg-slate-900'
                  }`}
                >
                  {task.status === 'Completed' && <Check className="w-3.5 h-3.5" />}
                </button>

                <div className="space-y-2">
                  <p className={`text-sm md:text-base font-semibold leading-relaxed ${task.status === 'Completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                    {task.task}
                  </p>

                  {/* Associated meeting info */}
                  {task.meetingId && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span>Source:</span>
                      <Link
                        to={`/meetings/${task.meetingId._id}`}
                        className="text-violet-400 hover:underline flex items-center gap-1 group font-medium"
                      >
                        <span>{task.meetingId.title}</span>
                        <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Priority badge */}
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                  task.priority === 'High'
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                    : task.priority === 'Medium'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                }`}
              >
                {task.priority}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center">
          <CheckSquare className="w-12 h-12 text-slate-600 mb-3" />
          <h3 className="font-bold text-white text-lg">No tasks here</h3>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            {activeFilter === 'Pending'
              ? 'Excellent! You have completed all of your meeting action items.'
              : 'Tasks marked as completed will show up here.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Tasks;
