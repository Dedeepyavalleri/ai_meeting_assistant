import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileAudio, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

const AudioUpload = ({ onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [stage, setStage] = useState(''); // 'uploading', 'transcribing', 'summarizing', ''
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    setError('');
    setSuccess(false);
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Check extension
    const allowedExtensions = ['.mp3', '.wav', '.m4a'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setError('Invalid file type. Please upload MP3, WAV, or M4A.');
      setFile(null);
      return;
    }

    // Check size (25MB limit)
    const maxSize = 25 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError('File size too large. Limit is 25MB.');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    // Autofill title if empty
    if (!title) {
      const baseName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.'));
      setTitle(baseName.replace(/[_-]/g, ' '));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const selectedFile = e.dataTransfer.files[0];
    if (!selectedFile) return;

    const allowedExtensions = ['.mp3', '.wav', '.m4a'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setError('Invalid file type. Please upload MP3, WAV, or M4A.');
      return;
    }

    const maxSize = 25 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError('File size too large. Limit is 25MB.');
      return;
    }

    setFile(selectedFile);
    if (!title) {
      const baseName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.'));
      setTitle(baseName.replace(/[_-]/g, ' '));
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      setError('Please provide both a meeting title and an audio file.');
      return;
    }

    setError('');
    setUploading(true);
    setStage('uploading');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('audio', file);

    // Dynamic fake step transition triggers for UX during longer AI processing
    const stageIntervals = [];
    const transitionStage = (nextStage, delay) => {
      const timeout = setTimeout(() => setStage(nextStage), delay);
      stageIntervals.push(timeout);
    };

    transitionStage('transcribing', 2000); // Shift to transcription simulation
    transitionStage('summarizing', 6000);   // Shift to summary simulation

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.post(`${apiUrl}/api/meetings`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Clear timeouts
      stageIntervals.forEach(clearTimeout);

      setSuccess(true);
      setFile(null);
      setTitle('');
      if (onUploadSuccess) {
        onUploadSuccess(res.data);
      }
    } catch (err) {
      stageIntervals.forEach(clearTimeout);
      setError(err.response?.data?.message || 'Failed to process audio meeting file.');
    } finally {
      setUploading(false);
      setStage('');
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-violet-500/10 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4">Process New Meeting</h2>

      {error && (
        <div className="mb-4 p-3 rounded-xl border border-red-500/20 bg-red-950/20 text-red-400 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-xl border border-emerald-500/20 bg-emerald-950/20 text-emerald-400 text-sm flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>Meeting uploaded, transcribed, and summarized successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Meeting / Lecture Title
          </label>
          <input
            type="text"
            placeholder="e.g. Project Sync, Physics 101 Lecture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={uploading}
            className="w-full bg-slate-950/60 border border-slate-800 text-white rounded-xl py-3 px-4 text-sm outline-none focus:border-violet-500/50 transition-all focus:bg-slate-900"
          />
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={!uploading ? triggerFileInput : undefined}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
            uploading
              ? 'border-violet-500/10 bg-slate-950/20 pointer-events-none'
              : file
              ? 'border-violet-500/40 bg-violet-950/5'
              : 'border-slate-800 hover:border-violet-500/30 bg-slate-950/40 hover:bg-slate-900/30'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".mp3,.wav,.m4a"
            className="hidden"
            disabled={uploading}
          />

          {uploading ? (
            <div className="text-center space-y-3">
              <RefreshCw className="w-10 h-10 text-violet-400 animate-spin mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  {stage === 'uploading' && 'Uploading audio to server...'}
                  {stage === 'transcribing' && 'Transcribing speech with OpenAI Whisper...'}
                  {stage === 'summarizing' && 'Extracting notes and action items with GPT...'}
                </p>
                <p className="text-xs text-slate-400 mt-1">This might take up to a minute depending on file size</p>
              </div>
            </div>
          ) : file ? (
            <div className="text-center space-y-2">
              <FileAudio className="w-10 h-10 text-violet-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-200 truncate max-w-[280px]">
                {file.name}
              </p>
              <p className="text-xs text-slate-400">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
              <span className="text-xs text-violet-400 underline hover:text-violet-300">
                Change file
              </span>
            </div>
          ) : (
            <div className="text-center space-y-2">
              <Upload className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">
                Drag and drop your audio here, or click to browse
              </p>
              <p className="text-xs text-slate-500">
                Supports MP3, WAV, M4A (Max 25MB)
              </p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploading || !file || !title.trim()}
          className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl py-3 transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {uploading ? 'Processing audio...' : 'Start AI Analysis'}
        </button>
      </form>
    </div>
  );
};

export default AudioUpload;
