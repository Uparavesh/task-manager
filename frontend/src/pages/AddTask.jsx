import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { taskService } from '../services/api';
import { PlusCircle, ArrowLeft, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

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
        // Wait 1.5 seconds then redirect to dashboard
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
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Link>

      <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 transition-colors">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create a New Task</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Add details to assign and track this task.
            </p>
          </div>
        </div>

        {apiError && (
          <div className="mb-6 bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500 p-4 rounded-md flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <span className="text-sm text-red-700 dark:text-red-400">{apiError}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-md flex items-start space-x-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-sm text-emerald-700 dark:text-emerald-400">
              Task created successfully! Redirecting you to Dashboard...
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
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
              className={`mt-1 block w-full px-4 py-2.5 border rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all ${
                errors.title 
                  ? 'border-red-300 focus:ring-red-500 dark:border-red-900/50' 
                  : 'border-gray-300 dark:border-gray-700 focus:ring-indigo-500 dark:focus:ring-indigo-400'
              }`}
              placeholder="e.g. Build Login Page UI"
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center">
                <AlertCircle className="h-3.5 w-3.5 mr-1 shrink-0" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Status Field */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Initial Status
            </label>
            <div className="mt-1 relative">
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="block w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>

          {/* Description Field */}
          <div>
            <div className="flex justify-between items-center">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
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
              rows={5}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              className={`mt-1 block w-full px-4 py-2.5 border rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all ${
                errors.description 
                  ? 'border-red-300 focus:ring-red-500 dark:border-red-900/50' 
                  : 'border-gray-300 dark:border-gray-700 focus:ring-indigo-500 dark:focus:ring-indigo-400'
              }`}
              placeholder="e.g. Design a fully responsive Login page layout including email and password validation, with clean visual layouts using React, Tailwind CSS and custom assets..."
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center">
                <AlertCircle className="h-3.5 w-3.5 mr-1 shrink-0" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Submit Actions */}
          <div className="flex items-center space-x-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 inline-flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Create Task'
              )}
            </button>
            <Link
              to="/"
              className="flex-1 inline-flex justify-center items-center py-3 px-4 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTask;
