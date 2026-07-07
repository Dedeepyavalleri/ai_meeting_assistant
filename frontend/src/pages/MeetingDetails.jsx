import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Calendar, FileText, CheckCircle, Clock, Volume2, Award } from 'lucide-react';

const MeetingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'transcript', 'tasks'

  const fetchMeetingDetails = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.get(`${apiUrl}/api/meetings/${id}`);
      setMeeting(res.data.meeting);
      setTasks(res.data.tasks);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch meeting details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetingDetails();
  }, [id]);

  const toggleTaskStatus = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.put(`${apiUrl}/api/tasks/${taskId}`, { status: nextStatus });
      // Update local state
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: nextStatus } : t));
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-600/30 border-t-violet-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl inline-block text-red-400 mb-4">
          {error || 'Meeting not found'}
        </div>
        <br />
        <Link to="/" className="text-violet-400 hover:underline flex items-center justify-center gap-2 mt-4">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const audioUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/${meeting.audioPath}`;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      {/* Back navigation */}
      <Link to="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      {/* Header Info */}
      <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{meeting.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-violet-400" />
              {meeting.createdAt 
                ? new Date(meeting.createdAt).toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : 'Date not available'}
            </span>
          </div>
        </div>

        {/* Audio Player */}
        <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <Volume2 className="w-5 h-5 text-violet-400 shrink-0 animate-pulse" />
          <audio src={audioUrl} controls className="h-8 max-w-[200px] sm:max-w-[240px] outline-none" />
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('summary')}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'summary'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Summary & Decisions
        </button>
        <button
          onClick={() => setActiveTab('transcript')}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'transcript'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Transcript
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'tasks'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Meeting Tasks ({tasks.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="mt-4">
        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div className="space-y-6">
            {/* Executive Summary */}
            <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 space-y-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-violet-400" />
                <span>Executive Summary</span>
              </h3>
              <p className="text-slate-300 leading-relaxed text-sm">
                {meeting.summary?.executiveSummary || 'No summary available.'}
              </p>
            </div>

            {/* Key Discussion Points & Decisions (Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Key points */}
              <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-violet-400" />
                  <span>Key Discussion Points</span>
                </h3>
                {meeting.summary?.keyDiscussionPoints?.length > 0 ? (
                  <ul className="space-y-3">
                    {meeting.summary.keyDiscussionPoints.map((point, index) => (
                      <li key={index} className="flex gap-2.5 items-start text-sm text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 text-sm">No discussion points recorded.</p>
                )}
              </div>

              {/* Decisions */}
              <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-violet-400" />
                  <span>Important Decisions</span>
                </h3>
                {meeting.summary?.importantDecisions?.length > 0 ? (
                  <ul className="space-y-3">
                    {meeting.summary.importantDecisions.map((decision, index) => (
                      <li key={index} className="flex gap-2.5 items-start text-sm text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                        <span>{decision}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 text-sm">No decisions recorded.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TRANSCRIPT TAB */}
        {activeTab === 'transcript' && (
          <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 space-y-4">
            <h3 className="text-lg font-bold text-white">Full Transcription</h3>
            <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80 max-h-[500px] overflow-y-auto">
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed text-sm">
                {meeting.transcript || 'No transcript generated.'}
              </p>
            </div>
          </div>
        )}

        {/* TASKS TAB */}
        {activeTab === 'tasks' && (
          <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 space-y-4">
            <h3 className="text-lg font-bold text-white">Action Items</h3>
            {tasks.length > 0 ? (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      task.status === 'Completed'
                        ? 'bg-slate-900/20 border-slate-850 opacity-60'
                        : 'bg-slate-950/40 border-slate-800 hover:border-violet-500/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTaskStatus(task._id, task.status)}
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-all cursor-pointer ${
                          task.status === 'Completed'
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'border-slate-600 hover:border-violet-400 bg-slate-900'
                        }`}
                      >
                        {task.status === 'Completed' && (
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                      <span className={`text-sm ${task.status === 'Completed' ? 'line-through text-slate-550' : 'text-slate-200'}`}>
                        {task.task}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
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
              <p className="text-slate-500 text-sm">No action items extracted from this meeting.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingDetails;
