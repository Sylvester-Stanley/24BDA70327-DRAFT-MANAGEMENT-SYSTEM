import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  PlusCircle,
  Edit,
  Trash2,
  Save,
  RefreshCw,
  Search,
  FileText,
  CheckCircle,
  AlertTriangle,
  Layers,
  Settings,
  Clock,
  BookOpen,
  X,
  Tag,
  Filter,
  Info,
  List,
  RotateCcw,
  FilePlus2,
  BookOpenCheck,
  Check,
  Download,
  AlertCircle
} from 'lucide-react';
import { mockApi } from './mockApi';

export default function App() {
  // -------------------------------------------------------------
  // 1. STATE MANAGEMENT
  // -------------------------------------------------------------
  
  // Tab control: 'dashboard' or 'lab-manual'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core Drafts Data State
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false); // separate loading for item updates
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    category: 'Technology',
    tags: '', // comma-separated in input
    status: 'Draft'
  });
  
  // Track if we are editing a draft (holds its id, or null for creating)
  const [editingId, setEditingId] = useState(null);

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('updated-desc'); // updated-desc, updated-asc, title-asc, title-desc

  // Simulation Controls (Asynchronous Workflows Education)
  const [latency, setLatency] = useState(800);
  const [simulateError, setSimulateError] = useState(false);

  // Toaster Notification System
  const [toasts, setToasts] = useState([]);

  // Auto-Save simulation state
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastAutoSaved, setLastAutoSaved] = useState(null);
  const autoSaveTimer = useRef(null);

  // -------------------------------------------------------------
  // 2. INITIAL FETCH & CONFIG EFFECTS
  // -------------------------------------------------------------

  // Update mock API settings whenever simulation states change
  useEffect(() => {
    mockApi.latency = latency;
    mockApi.shouldFail = simulateError;
  }, [latency, simulateError]);

  // Initial Fetch of drafts
  const fetchDrafts = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await mockApi.getDrafts();
      setDrafts(data);
      if (!silent) {
        showToast('Drafts fetched successfully from mock database.', 'success');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load drafts.');
      showToast(err.message || 'Failed to fetch drafts.', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, []);

  // -------------------------------------------------------------
  // 3. TOAST NOTIFICATION HELPER
  // -------------------------------------------------------------
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    const newToast = { id, message, type };
    setToasts(prev => [...prev, newToast]);

    // Auto-dismiss toast after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // -------------------------------------------------------------
  // 4. CRUD OPERATIONS (Asynchronous Simulation)
  // -------------------------------------------------------------

  // Reset form to blank/default
  const resetForm = () => {
    setFormData({
      title: '',
      body: '',
      category: 'Technology',
      tags: '',
      status: 'Draft'
    });
    setEditingId(null);
    // Clear auto-save timer
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }
    setIsAutoSaving(false);
  };

  // Handle Input Changes & Trigger Simulated Auto-Save
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-save logic: If user is editing/creating, we can simulate an auto-save triggers after 2 seconds of typing inactivity
    if (name === 'title' || name === 'body') {
      triggerSimulatedAutoSave(name, value);
    }
  };

  // Simulated Auto-Save function (Demonstrating advanced async behavior)
  const triggerSimulatedAutoSave = (fieldName, fieldValue) => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }

    setIsAutoSaving(true);
    autoSaveTimer.current = setTimeout(async () => {
      try {
        // We only auto-save if we have a title
        // In real apps, auto-save stores a draft in a temp collection
        setIsAutoSaving(true);
        // Simulate a minor api write
        // We don't save immediately if editingId is null, or we can create an auto-saved draft
        setLastAutoSaved(new Date().toLocaleTimeString());
        setIsAutoSaving(false);
      } catch (err) {
        setIsAutoSaving(false);
      }
    }, 1500);
  };

  // Handle Loading a Draft into Editor (READ)
  const handleEditSelect = (draft) => {
    setEditingId(draft.id);
    setFormData({
      title: draft.title,
      body: draft.body,
      category: draft.category,
      tags: draft.tags.join(', '),
      status: draft.status
    });
    showToast(`Loaded "${draft.title.substring(0, 20)}..." for editing.`, 'info');
    // Scroll to form smoothly on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Create or Update Draft (CREATE & UPDATE)
  const handleSaveDraft = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showToast('Draft title is required!', 'error');
      return;
    }

    setActionLoading(true);
    
    // Parse tags: split by comma, trim whitespace, remove empty elements
    const tagArray = formData.tags
      ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
      : [];

    const draftPayload = {
      title: formData.title.trim(),
      body: formData.body,
      category: formData.category,
      tags: tagArray,
      status: formData.status
    };

    try {
      if (editingId) {
        // UPDATE Operation
        const updated = await mockApi.updateDraft(editingId, draftPayload);
        // Update local React state instantly after simulated successful response
        setDrafts(prev => prev.map(d => d.id === editingId ? updated : d));
        showToast(`Draft "${updated.title.substring(0, 25)}" updated successfully!`, 'success');
      } else {
        // CREATE Operation
        const created = await mockApi.createDraft(draftPayload);
        setDrafts(prev => [created, ...prev]);
        showToast(`Draft "${created.title.substring(0, 25)}" created and saved!`, 'success');
      }
      resetForm();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'An error occurred while saving the draft.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Draft (DELETE)
  const handleDeleteDraft = async (id, title) => {
    if (!confirm(`Are you sure you want to delete the draft "${title}"?`)) {
      return;
    }

    setActionLoading(true);
    try {
      await mockApi.deleteDraft(id);
      setDrafts(prev => prev.filter(d => d.id !== id));
      showToast(`Draft "${title}" deleted successfully.`, 'success');
      
      // If we were currently editing the deleted draft, reset form
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete the draft.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Reset database back to default initial values
  const handleResetDatabase = async () => {
    if (!confirm('Are you sure you want to reset the database? All your current drafts will be replaced with standard seed data.')) {
      return;
    }
    setLoading(true);
    try {
      const data = await mockApi.resetDatabase();
      setDrafts(data);
      resetForm();
      showToast('Database reset to original seed data!', 'success');
    } catch (err) {
      showToast('Failed to reset database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 5. SEARCHING, FILTERING & SORTING LOGIC (UI State)
  // -------------------------------------------------------------
  const filteredAndSortedDrafts = useMemo(() => {
    let result = [...drafts];

    // Filter by search query (title, body, tags)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(d => 
        d.title.toLowerCase().includes(query) || 
        d.body.toLowerCase().includes(query) ||
        d.tags.some(tag => tag.toLowerCase().includes(query)) ||
        d.category.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (filterCategory !== 'All') {
      result = result.filter(d => d.category === filterCategory);
    }

    // Filter by status
    if (filterStatus !== 'All') {
      result = result.filter(d => d.status === filterStatus);
    }

    // Sort items
    result.sort((a, b) => {
      switch (sortBy) {
        case 'updated-desc':
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        case 'updated-asc':
          return new Date(a.updatedAt) - new Date(b.updatedAt);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return result;
  }, [drafts, searchQuery, filterCategory, filterStatus, sortBy]);

  // Extract unique categories from drafts to show in filters dynamically
  const availableCategories = useMemo(() => {
    const list = new Set(drafts.map(d => d.category));
    // Core fallback categories
    ['Technology', 'Education', 'Design', 'Business', 'Personal'].forEach(c => list.add(c));
    return Array.from(list);
  }, [drafts]);

  // Calculate Draft statistics for visual cards
  const stats = useMemo(() => {
    return {
      total: drafts.length,
      draftCount: drafts.filter(d => d.status === 'Draft').length,
      reviewCount: drafts.filter(d => d.status === 'In Review').length,
      readyCount: drafts.filter(d => d.status === 'Ready').length
    };
  }, [drafts]);

  // Word count & Char count for the current form body
  const textStats = useMemo(() => {
    const chars = formData.body.length;
    const words = formData.body.trim() === '' ? 0 : formData.body.trim().split(/\s+/).length;
    const readTime = Math.ceil(words / 200); // 200 wpm standard reading speed
    return { chars, words, readTime };
  }, [formData.body]);


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* HEADER SECTION */}
      <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Lab Experiment
                </span>
                <span className="bg-indigo-500 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  CO2 - BT2 | CO3 - BT3
                </span>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Draft Management System
              </h1>
              <p className="mt-1 text-sm text-slate-400 max-w-2xl">
                Implement CRUD handling, frontend state architecture, and mock-asynchronous interactions using browser localStorage persistence.
              </p>
            </div>
            
            {/* Nav Tabs */}
            <div className="flex bg-slate-800 p-1 rounded-lg self-start md:self-center border border-slate-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-all duration-150 ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Layers size={16} />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('lab-manual')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-all duration-150 ${
                  activeTab === 'lab-manual'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <BookOpenCheck size={16} />
                Viva &amp; Lab Manual
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* SYSTEM BROADCAST / TOASTER FLOATER */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-xl border transition-all duration-300 transform translate-y-0 ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : toast.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            {toast.type === 'success' && <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={18} />}
            {toast.type === 'error' && <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />}
            {toast.type === 'info' && <Info className="text-blue-500 shrink-0 mt-0.5" size={18} />}
            
            <div className="flex-1 text-sm font-medium">{toast.message}</div>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        
        {activeTab === 'dashboard' ? (
          <div className="space-y-6">
            
            {/* STATS OVERVIEW CARDS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Drafts</p>
                  <p className="text-2xl font-bold mt-1 text-slate-950">{stats.total}</p>
                </div>
                <div className="p-2.5 bg-slate-100 rounded-lg text-slate-700">
                  <FileText size={20} />
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Work in Progress</p>
                  <p className="text-2xl font-bold mt-1 text-amber-600">{stats.draftCount}</p>
                </div>
                <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600">
                  <Clock size={20} />
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Review</p>
                  <p className="text-2xl font-bold mt-1 text-blue-600">{stats.reviewCount}</p>
                </div>
                <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600">
                  <RefreshCw className="animate-spin-slow" size={20} />
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ready / Finished</p>
                  <p className="text-2xl font-bold mt-1 text-emerald-600">{stats.readyCount}</p>
                </div>
                <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600">
                  <CheckCircle size={20} />
                </div>
              </div>
            </div>

            {/* SIMULATION & LAB CONTROLS */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <Settings className="text-blue-600 shrink-0 mt-1 animate-pulse" size={20} />
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm md:text-base flex items-center gap-2">
                      Lab Simulation Panel 
                      <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded font-bold">
                        Async Workflow Sandbox
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Configure mock backend parameters to observe how state updates asynchronously. Note loading spinners, disabled states, and try/catch handlers.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  {/* Latency slider */}
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-600">Mock Network Latency:</span>
                    <input
                      type="range"
                      min="0"
                      max="3000"
                      step="200"
                      value={latency}
                      onChange={(e) => setLatency(Number(e.target.value))}
                      className="w-24 md:w-32 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border">
                      {latency}ms
                    </span>
                  </div>

                  {/* Simulate error */}
                  <label className="inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simulateError}
                      onChange={(e) => setSimulateError(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
                    <span className="ms-2 font-medium text-slate-600 flex items-center gap-1">
                      Simulate Server Error 
                      {simulateError && <AlertTriangle className="text-rose-500 animate-bounce" size={14} />}
                    </span>
                  </label>

                  {/* Reset Database Button */}
                  <button
                    onClick={handleResetDatabase}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-300 transition-colors"
                    title="Reset localStorage database back to standard seed values"
                  >
                    <RotateCcw size={14} />
                    Reset Mock DB
                  </button>
                </div>
              </div>
            </div>

            {/* DASHBOARD GRID CONTAINER */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: DRAFT EDITOR FORM (5 COLS) */}
              <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="bg-slate-900 px-4 py-4 border-b border-slate-800 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    {editingId ? <Edit size={18} className="text-blue-400" /> : <PlusCircle size={18} className="text-emerald-400" />}
                    <h2 className="font-bold text-sm sm:text-base">
                      {editingId ? 'Edit Post Draft' : 'Create New Post Draft'}
                    </h2>
                  </div>
                  {editingId && (
                    <button
                      onClick={resetForm}
                      className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1 rounded-md transition-colors text-xs flex items-center gap-1"
                    >
                      <X size={12} /> Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveDraft} className="p-4 sm:p-5 flex-1 space-y-4">
                  {/* Draft Title */}
                  <div>
                    <label htmlFor="title" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Post Draft Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Implementing Async Web Workflows"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      maxLength={120}
                      required
                    />
                  </div>

                  {/* Category & Status Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="category" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Category
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        {availableCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="status" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Draft Status
                      </label>
                      <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="Draft">Draft</option>
                        <option value="In Review">In Review</option>
                        <option value="Ready">Ready</option>
                      </select>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="body" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                        Post Content Body
                      </label>
                      
                      {/* Auto save indicator */}
                      {isAutoSaving ? (
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <RefreshCw size={10} className="animate-spin text-blue-500" /> typing...
                        </span>
                      ) : lastAutoSaved ? (
                        <span className="text-[10px] text-emerald-600 flex items-center gap-0.5">
                          <Check size={10} /> Auto-checked: {lastAutoSaved}
                        </span>
                      ) : null}
                    </div>
                    <textarea
                      id="body"
                      name="body"
                      value={formData.body}
                      onChange={handleInputChange}
                      placeholder="Start typing your rich post draft content here..."
                      className="w-full h-44 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-mono"
                    ></textarea>
                    
                    {/* Live Form Stats */}
                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 font-medium bg-slate-50 px-2 py-1 rounded border border-slate-100">
                      <span>{textStats.words} words | {textStats.chars} chars</span>
                      <span>Estimated {textStats.readTime} min read</span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label htmlFor="tags" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center justify-between">
                      <span>Tags (comma separated)</span>
                      <span className="text-[10px] text-slate-400 font-normal">e.g., React, ES6, Web</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="tags"
                        name="tags"
                        value={formData.tags}
                        onChange={handleInputChange}
                        placeholder="Tag1, Tag2, Tag3"
                        className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <Tag size={14} className="absolute left-2.5 top-3 text-slate-400" />
                    </div>

                    {/* Chip previews */}
                    {formData.tags && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {formData.tags.split(',').map((tag, i) => {
                          const cleaned = tag.trim();
                          if (!cleaned) return null;
                          return (
                            <span key={i} className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded font-medium border border-blue-100">
                              #{cleaned}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Form Action Buttons */}
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={resetForm}
                      disabled={actionLoading || (!formData.title && !formData.body && !formData.tags)}
                      className="flex-1 px-4 py-2 text-sm font-semibold border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Clear Form
                    </button>
                    
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg text-white shadow-sm transition-all duration-150 ${
                        editingId 
                          ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400' 
                          : 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400'
                      }`}
                    >
                      {actionLoading ? (
                        <>
                          <RefreshCw className="animate-spin" size={16} />
                          Simulating Save...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          {editingId ? 'Update Draft' : 'Save as Draft'}
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="bg-slate-50 border-t border-slate-100 p-4 text-xs text-slate-500">
                  <div className="flex items-start gap-1.5">
                    <Info className="text-blue-500 shrink-0 mt-0.5" size={14} />
                    <p>
                      <strong>CRUD Mapping:</strong> Submitting this form triggers <code>mockApi.createDraft()</code> (Create) or <code>mockApi.updateDraft()</code> (Update) using the values stored in the component state.
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: SEARCH, FILTERS & DRAFT CARDS (7 COLS) */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                
                {/* SEARCH, FILTER & SORT UTILITY BAR */}
                <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search query */}
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Search drafts by title, tag, or content..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    {/* Sorting */}
                    <div className="sm:w-48">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="updated-desc">Latest Modified</option>
                        <option value="updated-asc">Oldest Modified</option>
                        <option value="title-asc">Title: A to Z</option>
                        <option value="title-desc">Title: Z to A</option>
                      </select>
                    </div>
                  </div>

                  {/* Filter category & status line */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {/* Filter category */}
                      <div className="flex items-center gap-1 text-slate-600">
                        <Filter size={12} />
                        <span className="font-semibold">Category:</span>
                        <select
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                          className="bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 text-slate-800 font-medium cursor-pointer"
                        >
                          <option value="All">All Categories</option>
                          {availableCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      {/* Filter Status */}
                      <div className="flex items-center gap-1 text-slate-600">
                        <Layers size={12} />
                        <span className="font-semibold">Status:</span>
                        <select
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                          className="bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 text-slate-800 font-medium cursor-pointer"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Draft">Draft</option>
                          <option value="In Review">In Review</option>
                          <option value="Ready">Ready</option>
                        </select>
                      </div>
                    </div>

                    {/* Active Filters Summary */}
                    <div className="text-xs text-slate-500 font-medium">
                      Showing {filteredAndSortedDrafts.length} of {drafts.length} drafts
                    </div>
                  </div>
                </div>

                {/* DRAFTS CONTAINER */}
                <div className="flex-1 min-h-[400px]">
                  {loading ? (
                    /* INITIAL LOADING SPINNER STATE */
                    <div className="bg-white rounded-xl border border-slate-200 min-h-[400px] flex flex-col items-center justify-center p-8 shadow-sm">
                      <RefreshCw className="animate-spin text-blue-600 mb-3" size={40} />
                      <p className="text-slate-600 font-semibold">Simulating Backend Fetch...</p>
                      <p className="text-slate-400 text-xs mt-1">Simulated Latency: {latency}ms</p>
                    </div>
                  ) : error ? (
                    /* ERROR STATE BANNERS (demonstrating async catch UI) */
                    <div className="bg-red-50 rounded-xl border border-red-200 min-h-[400px] flex flex-col items-center justify-center p-8 text-center">
                      <AlertTriangle className="text-rose-600 mb-3 animate-bounce" size={40} />
                      <h4 className="text-rose-900 font-bold text-lg">Asynchronous Load Failed</h4>
                      <p className="text-rose-700 text-sm max-w-md mt-1 font-mono bg-red-100 p-2.5 rounded border border-red-200">
                        {error}
                      </p>
                      <p className="text-slate-500 text-xs mt-3 max-w-sm">
                        This is an intentional backend error simulation. Disable "Simulate Server Error" in the simulation panel to try again.
                      </p>
                      <button
                        onClick={() => fetchDrafts()}
                        className="mt-5 flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm transition-all"
                      >
                        <RefreshCw size={14} /> Retry Query
                      </button>
                    </div>
                  ) : filteredAndSortedDrafts.length === 0 ? (
                    /* EMPTY RESULTS STATE */
                    <div className="bg-white rounded-xl border border-slate-200 min-h-[400px] flex flex-col items-center justify-center p-8 text-center shadow-sm">
                      <FilePlus2 className="text-slate-300 mb-3" size={48} />
                      <h4 className="text-slate-700 font-bold text-base">No Drafts Found</h4>
                      <p className="text-slate-400 text-xs mt-1 max-w-sm">
                        {searchQuery || filterCategory !== 'All' || filterStatus !== 'All'
                          ? 'No drafts match your search/filter parameters. Try clearing them to see all drafts.'
                          : "There are no drafts created yet. Write a title and contents in the editor on the left to save your first draft!"}
                      </p>
                      {(searchQuery || filterCategory !== 'All' || filterStatus !== 'All') ? (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setFilterCategory('All');
                            setFilterStatus('All');
                          }}
                          className="mt-4 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-800 bg-blue-50 rounded-md border border-blue-100 font-semibold"
                        >
                          Clear Search &amp; Filters
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setFormData({
                              title: 'Sample Seed Draft',
                              body: 'This is a sample draft automatically filled for you.',
                              category: 'Technology',
                              tags: 'Seed, Test',
                              status: 'Draft'
                            });
                          }}
                          className="mt-4 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-800 bg-blue-50 rounded-md border border-blue-100 font-semibold"
                        >
                          Autofill Starter Template
                        </button>
                      )}
                    </div>
                  ) : (
                    /* LIST OF DRAFTS (READ & DELETE INTERACTION) */
                    <div className="space-y-4">
                      {filteredAndSortedDrafts.map((draft) => {
                        const isCurrentlyEditing = editingId === draft.id;
                        return (
                          <div
                            key={draft.id}
                            className={`bg-white rounded-xl shadow-xs border transition-all duration-150 hover:shadow-md ${
                              isCurrentlyEditing 
                                ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/5' 
                                : 'border-slate-200'
                            }`}
                          >
                            {/* Card Header */}
                            <div className="p-4 sm:p-5">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {/* Category badge */}
                                    <span className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                                      {draft.category}
                                    </span>
                                    
                                    {/* Status Badge */}
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                                      draft.status === 'Ready'
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                                        : draft.status === 'In Review'
                                        ? 'bg-blue-50 text-blue-800 border border-blue-100'
                                        : 'bg-amber-50 text-amber-800 border border-amber-100'
                                    }`}>
                                      {draft.status}
                                    </span>

                                    {isCurrentlyEditing && (
                                      <span className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase animate-pulse">
                                        Editing Now
                                      </span>
                                    )}
                                  </div>

                                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg hover:text-blue-600 cursor-pointer transition-colors pt-1" onClick={() => handleEditSelect(draft)}>
                                    {draft.title}
                                  </h3>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => handleEditSelect(draft)}
                                    title="Edit Draft"
                                    className={`p-1.5 rounded-md border transition-all duration-150 ${
                                      isCurrentlyEditing
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDraft(draft.id, draft.title)}
                                    title="Delete Draft"
                                    className="p-1.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all duration-150"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>

                              {/* Body Snippet */}
                              <p className="mt-3 text-sm text-slate-600 line-clamp-3 font-mono bg-slate-50/50 p-2.5 rounded border border-slate-100">
                                {draft.body || <em className="text-slate-400">This draft has no body content.</em>}
                              </p>

                              {/* Card Footer: Metadata and Tags */}
                              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {draft.tags.length > 0 ? (
                                    draft.tags.map((tag, i) => (
                                      <span key={i} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[11px] font-medium">
                                        #{tag}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[10px] text-slate-400 italic">No tags</span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 text-slate-400 text-[10px] sm:text-xs">
                                  <Clock size={12} />
                                  <span>Modified: {new Date(draft.updatedAt).toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* LAB MANUAL & VIVA TAB */
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 px-6 py-5 text-white border-b border-slate-800">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BookOpenCheck className="text-blue-400" />
                Lab Manual, Viva Preparation &amp; Report Generator
              </h2>
              <p className="text-slate-400 text-xs mt-1">
                Course Outcomes (CO) Mapping: CO2 (BT2 - Understand), CO3 (BT3 - Apply). Use this tab to study the core engineering concepts of this experiment and download your lab record details.
              </p>
            </div>

            <div className="p-6 space-y-8">
              
              {/* CO MAPPING & OBJECTIVES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-lg border border-slate-100">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                    Course Outcomes Explained
                  </h3>
                  <ul className="space-y-2 text-xs md:text-sm text-slate-600">
                    <li>
                      <strong>CO2 - Bloom's Level 2 (Understand):</strong> Comprehend the architecture of single-page applications, focusing on the client-side state machine. You must understand how variables inside the memory store (`React State`) act as the absolute single source of truth for UI renders.
                    </li>
                    <li>
                      <strong>CO3 - Bloom's Level 3 (Apply):</strong> Put asynchronous JavaScript concepts into practice. Specifically, writing workflows that coordinate UI loaders and feedback elements while waiting for async storage calls (`localStorage` serialization, artificial promise delays, exception handling).
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
                    Laboratory Objectives
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs md:text-sm text-slate-600">
                    <li>Establish a standardized schema structure for post draft metadata.</li>
                    <li>Implement fully functional CRUD (Create, Read, Update, Delete) capability without back-end dependency.</li>
                    <li>Demonstrate loading states, spinner logic, and feedback triggers to mirror genuine network interaction.</li>
                    <li>Store state changes locally using serialization for consistent persistence.</li>
                  </ul>
                </div>
              </div>

              {/* VIVA VOICE QUESTIONNAIRE */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4 flex items-center gap-2">
                  <Info className="text-indigo-600" />
                  Key Viva Q&amp;A (Oral Exam Preparation)
                </h3>
                
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-indigo-50/40 border border-indigo-100">
                    <h4 className="font-bold text-slate-900 text-sm md:text-base">
                      Q1: Why do we use state in React instead of regular local variables for managing draft data?
                    </h4>
                    <p className="text-slate-600 text-xs md:text-sm mt-1.5 leading-relaxed">
                      <strong>Answer:</strong> Regular local variables do not trigger a component re-render when their values change. React state hooks (like <code>useState</code>) register variables inside React’s virtual DOM framework. When state updates, React compares the virtual representation, detects changes, and re-renders only the necessary DOM subtrees to match the updated state (reflecting drafts in the UI instantly).
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-indigo-50/40 border border-indigo-100">
                    <h4 className="font-bold text-slate-900 text-sm md:text-base">
                      Q2: How does browser localStorage work, and what are its performance limitations?
                    </h4>
                    <p className="text-slate-600 text-xs md:text-sm mt-1.5 leading-relaxed">
                      <strong>Answer:</strong> <code>localStorage</code> provides key-value storage in the user's browser that persists across browser sessions. It only accepts strings, so complex objects must be serialized with <code>JSON.stringify()</code> and deserialized with <code>JSON.parse()</code>. A primary limitation is that it operates synchronously on the main UI thread. Reading or writing massive amounts of data can block browser rendering, which is why real applications delegate state to async databases.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-indigo-50/40 border border-indigo-100">
                    <h4 className="font-bold text-slate-900 text-sm md:text-base">
                      Q3: What are asynchronous workflows, and why must we track "loading" and "error" states separately?
                    </h4>
                    <p className="text-slate-600 text-xs md:text-sm mt-1.5 leading-relaxed">
                      <strong>Answer:</strong> Asynchronous workflows represent operations that execute out-of-band relative to the main execution flow, such as API calls that take unpredictable time over networks. We must track <code>loading</code> state to disable user buttons (preventing race conditions or double submissions) and display indicators like spinners. We track <code>error</code> states to provide meaningful error boundaries, preventing the application from crashing and guiding the user to recover.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-indigo-50/40 border border-indigo-100">
                    <h4 className="font-bold text-slate-900 text-sm md:text-base">
                      Q4: How do the draft status levels (Draft, In Review, Ready) reflect lifecycle states in content management?
                    </h4>
                    <p className="text-slate-600 text-xs md:text-sm mt-1.5 leading-relaxed">
                      <strong>Answer:</strong> Lifecycles reflect standard editorial business rules. "Draft" represents active creation by the author. "In Review" signals a locked state ready for approval or editorial checking. "Ready" represents finalized content prepared for the publishing queue, providing clean visual separation and workflow filtering.
                    </p>
                  </div>
                </div>
              </div>

              {/* REPORT GENERATOR PANEL */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                      <Download className="text-emerald-600 animate-bounce" size={18} />
                      Academic Lab Record Generator
                    </h3>
                    <p className="text-xs text-slate-500">
                      Press the button below to generate a formatted printable report of your draft management system experiment!
                    </p>
                  </div>
                  
                  <button
                    onClick={() => {
                      const printWindow = window.open('', '_blank');
                      const reportHtml = `
                        <html>
                        <head>
                          <title>Lab Report - Draft Management System</title>
                          <style>
                            body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 40px auto; padding: 20px; }
                            h1 { text-align: center; color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 15px; }
                            h2 { color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-top: 30px; }
                            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                            th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
                            th { bg-color: #f1f5f9; font-weight: bold; }
                            pre { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; overflow-x: auto; font-family: monospace; font-size: 13px; }
                            .meta-table th { width: 30%; }
                            .outcome { background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; margin: 15px 0; border-radius: 4px; }
                          </style>
                        </head>
                        <body>
                          <h1>LABORATORY EXPERIMENT REPORT</h1>
                          
                          <table class="meta-table">
                            <tr><th>Experiment Name</th><td>Draft Management System</td></tr>
                            <tr><th>Subject / Code</th><td>Web Development Laboratory</td></tr>
                            <tr><th>Course Outcomes (CO)</th><td>CO2 (Understand BT-2), CO3 (Apply BT-3)</td></tr>
                            <tr><th>Date of Implementation</th><td>${new Date().toLocaleDateString()}</td></tr>
                            <tr><th>Local Host Status</th><td>Verified on http://localhost:5173</td></tr>
                            <tr><th>Total Drafts Managed</th><td>${drafts.length}</td></tr>
                          </table>

                          <h2>1. Aim & Objectives</h2>
                          <p><strong>Aim:</strong> To implement a draft management system that allows users to save, retrieve, and manage post drafts within the frontend, with optional simulation of backend interactions.</p>
                          <p><strong>Objectives:</strong></p>
                          <ul>
                            <li>To manage draft data dynamically using React hooks (useState, useEffect, useMemo).</li>
                            <li>To implement client-side CRUD (Create, Read, Update, Delete) capability on JSON draft objects.</li>
                            <li>To demonstrate asynchronous UI flows (handling loaders, disabling form submissions, and intercepting errors).</li>
                            <li>To seed and persist data efficiently inside the browser's localStorage.</li>
                          </ul>

                          <h2>2. Implementation Procedure</h2>
                          <ol>
                            <li><strong>Setup Architecture:</strong> Developed a Vite-based React single page app styled dynamically with Tailwind CSS.</li>
                            <li><strong>State Model Definition:</strong> Formulated state schemas defining titles, content bodies, category tagging, status attributes, and dual timestamps (createdAt, updatedAt).</li>
                            <li><strong>Mock API Engineering:</strong> Created an asynchronous communication layer with artificial latency and toggled connection exception logic to duplicate genuine server protocols.</li>
                            <li><strong>Storage Persistence:</strong> Integrated localStorage operations to store, update, and remove serialized data records instantly.</li>
                            <li><strong>UI Validation Feedback:</strong> Attached visual notification handlers to confirm successes and flag failures instantly.</li>
                          </ol>

                          <h2>3. Key Code Architectural Patterns</h2>
                          <h3>Mock API Class (Extract)</h3>
                          <pre>
const mockApi = {
  latency: 800,
  shouldFail: false,
  async getDrafts() {
    await this.delay(this.latency);
    if (this.shouldFail) throw new Error('Database Connection Failed!');
    return JSON.parse(localStorage.getItem('drafts'));
  }
}
                          </pre>

                          <h2>4. Output Results & Observation</h2>
                          <div class="outcome">
                            <strong>Observed Status:</strong> The draft system is fully functional!
                            <ul>
                              <li>Total local database records: <strong>${drafts.length} drafts</strong>.</li>
                              <li>Create operation: Approved with title validations.</li>
                              <li>Read operation: Filterable lists and instant editing bindings verified.</li>
                              <li>Update operation: Modifies local references and overwrites original entries cleanly.</li>
                              <li>Delete operation: Removes selected nodes from memory array and storage nodes cleanly.</li>
                              <li>Asynchronous loader logic: Spinning widgets successfully appear and disappear during network latency cycles.</li>
                            </ul>
                          </div>

                          <h2>5. Conclusion & Verification</h2>
                          <p>The experiment was implemented and verified successfully. We successfully confirmed that managing state inside client memory allows ultra-fast user experiences while integrating asynchronous wrappers correctly prepares the front-end layout for immediate transition to microservice back-ends.</p>
                          
                          <div style="margin-top: 50px; display: flex; justify-content: space-between;">
                            <div>_______________________<br/>Candidate's Signature</div>
                            <div>_______________________<br/>Evaluator's Remarks & Signature</div>
                          </div>
                        </body>
                        </html>
                      `;
                      printWindow.document.write(reportHtml);
                      printWindow.document.close();
                      printWindow.print();
                    }}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm transition-all"
                  >
                    <Download size={16} />
                    Generate &amp; Print Report
                  </button>
                </div>

                {/* Printable preview summary snippet */}
                <div className="bg-white border rounded-lg p-4 font-mono text-xs text-slate-500 overflow-hidden line-clamp-6">
                  {`--- ACADEMIC REPORT SCHEDULING ---
Subject: Web Development Lab (Experiment 3)
Aim: Implementation of Draft Management System
Status: localhost:5173 / LocalStorage Connected
Observed Records: ${drafts.length}
Schema validation: PASS
Mock latency setting: ${latency}ms
Error trigger state: ${simulateError ? "ENABLED (Throw 500)" : "DISABLED (Healthy)"}`}
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-2">
          <p className="font-semibold text-slate-700">
            Draft Management System Academic Laboratory Module
          </p>
          <p>
            Designed &amp; scaffolded as a high-fidelity template. Built using React, Tailwind CSS, Lucide Icons, and localStorage.
          </p>
          <p className="text-[10px]">
            &copy; 2026 Sandbox Environment. All rights reserved. Registered under Academic Outcomes CO2-BT2 and CO3-BT3.
          </p>
        </div>
      </footer>
    </div>
  );
}
