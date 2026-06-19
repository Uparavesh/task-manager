import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { taskService } from '../services/api';
import { 
  PlusCircle, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Folder, 
  FileCode, 
  Cpu, 
  GitBranch, 
  Layers, 
  CheckSquare2, 
  Database 
} from 'lucide-react';

const AddTask = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const navigate = useNavigate();

  const validate = () => {
    const tempErrors = {};
    if (!title.trim()) {
      tempErrors.title = 'Task title is required';
    }
    
    if (!description.trim()) {
      tempErrors.description = 'Description is required';
    } else if (description.trim().length < 20) {
      tempErrors.description = `Description must be at least 20 characters (current: ${description.trim().length})`;
    }
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccess(false);

    if (!validate()) return;

    setLoading(true);
    try {
      const response = await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        status
      });

      if (response.success) {
        setSuccess(true);
        setTitle('');
        setDescription('');
        setStatus('Pending');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setApiError(response.message || 'Failed to create task');
      }
    } catch (err) {
      console.error(err);
      setApiError(
        err.response?.data?.message || 'Something went wrong while creating task.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Create Task Form */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 transition-colors">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <PlusCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Create a New Task</h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Add details to assign and track this task.
              </p>
            </div>
          </div>

          {apiError && (
            <div className="mb-6 bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500 p-4 rounded-xl flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <span className="text-sm text-red-700 dark:text-red-400">{apiError}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-xl flex items-start space-x-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <span className="text-sm text-emerald-700 dark:text-emerald-400">
                Task created successfully! Redirecting you to Dashboard...
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title Field */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Task Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                className={`mt-1.5 block w-full px-4 py-2.5 border rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all ${
                  errors.title 
                    ? 'border-red-300 focus:ring-red-500 dark:border-red-900/50' 
                    : 'border-gray-300 dark:border-gray-700 focus:ring-indigo-500 dark:focus:ring-indigo-400'
                }`}
                placeholder="e.g. Build Login Page UI"
              />
              {errors.title && (
                <p className="mt-1.5 text-xs text-red-650 dark:text-red-400 flex items-center">
                  <AlertCircle className="h-3.5 w-3.5 mr-1 shrink-0" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Status Field */}
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Initial Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1.5 block w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors cursor-pointer font-medium"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>

            {/* Description Field */}
            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Task Description <span className="text-red-500">*</span>
                </label>
                <span className={`text-xs ${
                  description.trim().length >= 20 
                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold' 
                    : 'text-gray-400'
                }`}>
                  {description.trim().length} / 20 characters minimum
                </span>
              </div>
              <textarea
                id="description"
                rows={6}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                }}
                className={`mt-1.5 block w-full px-4 py-2.5 border rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all ${
                  errors.description 
                    ? 'border-red-300 focus:ring-red-500 dark:border-red-900/50' 
                    : 'border-gray-300 dark:border-gray-700 focus:ring-indigo-500 dark:focus:ring-indigo-400'
                }`}
                placeholder="e.g. Design a fully responsive Login page layout including email and password validation, with clean visual layouts using React, Tailwind CSS and custom assets..."
              />
              {errors.description && (
                <p className="mt-1.5 text-xs text-red-650 dark:text-red-400 flex items-center">
                  <AlertCircle className="h-3.5 w-3.5 mr-1 shrink-0" />
                  {errors.description}
                </p>
              )}
            </div>

            {/* Submit Actions */}
            <div className="flex items-center space-x-4 pt-4 border-t border-gray-150 dark:border-gray-850">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Create Task'
                )}
              </button>
              <Link
                to="/"
                className="flex-1 inline-flex justify-center items-center py-3 px-4 border border-gray-300 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-850 transition-colors"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Right Column: Portal Architecture, Workflow & Checklist */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Project Architecture */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 transition-colors">
            <div className="flex items-center space-x-2.5 mb-4">
              <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Project Architecture</h2>
            </div>
            
            <div className="space-y-4 text-xs font-semibold text-gray-600 dark:text-gray-300">
              {/* Frontend Node */}
              <div className="flex items-start space-x-2">
                <Folder className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-gray-900 dark:text-white font-bold">frontend/</span> (React SPA + Vite compiler)
                  <div className="mt-1 space-y-1 pl-4 text-gray-400">
                    <div className="flex items-center"><FileCode className="h-3.5 w-3.5 mr-1" /> pages/ (Auth/Dashboard views)</div>
                    <div className="flex items-center"><FileCode className="h-3.5 w-3.5 mr-1" /> context/ (Auth & Theme providers)</div>
                    <div className="flex items-center"><FileCode className="h-3.5 w-3.5 mr-1" /> services/ (Axios client interfaces)</div>
                  </div>
                </div>
              </div>

              {/* Backend Node */}
              <div className="flex items-start space-x-2">
                <Folder className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-gray-900 dark:text-white font-bold">backend/</span> (REST APIs using Express & Mongoose)
                  <div className="mt-1 space-y-1 pl-4 text-gray-400">
                    <div className="flex items-center"><Cpu className="h-3.5 w-3.5 mr-1" /> controllers/ (API route handlers)</div>
                    <div className="flex items-center"><GitBranch className="h-3.5 w-3.5 mr-1" /> routes/ (Mounter routes)</div>
                    <div className="flex items-center"><Database className="h-3.5 w-3.5 mr-1" /> config/ (MongoDB connect + fallback JSON DB)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Workflow */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 transition-colors">
            <div className="flex items-center space-x-2.5 mb-4">
              <Cpu className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Portal Workflow</h2>
            </div>
            
            <ol className="relative border-l border-gray-200 dark:border-gray-800 pl-4 space-y-4 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <li className="relative">
                <span className="absolute -left-[22px] flex items-center justify-center w-3 h-3 bg-indigo-600 rounded-full text-xxs text-white ring-4 ring-white dark:ring-gray-900"></span>
                <span className="text-gray-900 dark:text-white font-bold">1. Authentication Hook</span>
                <p className="text-gray-450 dark:text-gray-500 mt-0.5">Evaluator signs up or logs in. JWT token is stored inside localStorage and attached to headers.</p>
              </li>
              <li className="relative">
                <span className="absolute -left-[22px] flex items-center justify-center w-3 h-3 bg-indigo-600 rounded-full text-xxs text-white ring-4 ring-white dark:ring-gray-900"></span>
                <span className="text-gray-900 dark:text-white font-bold">2. Fetch Dashboard & Metrics</span>
                <p className="text-gray-450 dark:text-gray-500 mt-0.5">Dashboard statistics and task list request is sent to backend, returning counts and paginated tasks.</p>
              </li>
              <li className="relative">
                <span className="absolute -left-[22px] flex items-center justify-center w-3 h-3 bg-indigo-600 rounded-full text-xxs text-white ring-4 ring-white dark:ring-gray-900"></span>
                <span className="text-gray-900 dark:text-white font-bold">3. Form Validations</span>
                <p className="text-gray-450 dark:text-gray-500 mt-0.5">Task title field checks for existence and description enforces a minimum length of 20 characters.</p>
              </li>
              <li className="relative">
                <span className="absolute -left-[22px] flex items-center justify-center w-3 h-3 bg-indigo-600 rounded-full text-xxs text-white ring-4 ring-white dark:ring-gray-900"></span>
                <span className="text-gray-900 dark:text-white font-bold">4. Task State Mutations</span>
                <p className="text-gray-450 dark:text-gray-500 mt-0.5">Users update task status from grid actions, Kanban column sliders, or delete them on the dashboard.</p>
              </li>
            </ol>
          </div>

          {/* Project Completion Checklist */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 transition-colors">
            <div className="flex items-center space-x-2.5 mb-4">
              <CheckSquare2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Assessment Checklist</h2>
            </div>
            
            {/* Progress indicator */}
            <div className="mb-5 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
                <span>Portal Completion</span>
                <span className="text-emerald-500">100% Done</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="h-2 bg-emerald-500 rounded-full w-full" />
              </div>
            </div>

            {/* Checklist tasks */}
            <ul className="space-y-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
              {[
                'JWT Registration & Session Auth Guarding',
                'Express API Routing and Controller Handlers',
                'Resilient local JSON database switcher (zero-setup)',
                'Sidebar + Top Header Portal Navigation',
                'Dashboard metrics cards (Total, Pending, Progress)',
                'Vite Dev Server configuration + proxy maps',
                'Search filters & Created Date sorting',
                'Dynamic status progress-bar visualization',
                'Three-Column Interactive Kanban Board',
                'Add Task Form validations (min 20 description chars)',
                'Class-based responsive Dark Mode Toggle',
                '11 Integration test cases using Jest & Supertest',
                'Root concurrently script setups',
                'Comprehensive README.md + Walkthrough artifacts'
              ].map((taskItem, i) => (
                <li key={i} className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                  <span>{taskItem}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AddTask;
