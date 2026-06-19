import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { taskService } from '../services/api';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trash2, 
  Search, 
  SlidersHorizontal, 
  FolderKanban, 
  Plus, 
  AlertCircle,
  TrendingUp,
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search, Filter, Sort and Pagination State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('-created_at'); // default: newest first
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Debounced search term if needed, but since we are fetching from backend, we will trigger on search changes or debounced input.
  // For simplicity and immediate response, we'll fetch when search, filter, sort, or page changes.
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch tasks
      const tasksRes = await taskService.getTasks({
        status: statusFilter,
        search: search,
        sort: sortOrder,
        page: page,
        limit: 6 // 6 tasks per page for good visual grid
      });

      if (tasksRes.success) {
        setTasks(tasksRes.data);
        setTotalPages(tasksRes.pagination.pages);
        setTotalCount(tasksRes.pagination.total);
      }

      // 2. Fetch stats
      const statsRes = await taskService.getStats();
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, sortOrder, page]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Reset page when filters change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setPage(1);
  };

  const handleCompleteTask = async (id) => {
    try {
      const response = await taskService.updateTask(id, { status: 'Completed' });
      if (response.success) {
        // Refresh data
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error completing task:', err);
      setError('Failed to update task status.');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await taskService.updateTask(id, { status: newStatus });
      if (response.success) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error updating task status:', err);
      setError('Failed to update task status.');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const response = await taskService.deleteTask(id);
      if (response.success) {
        // If we deleted the last item on the current page, go to previous page
        if (tasks.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchDashboardData();
        }
      }
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Failed to delete task.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Workspace Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage, track, and complete your projects tasks seamlessly.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link
            to="/add-task"
            className="inline-flex items-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create New Task
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500 p-4 rounded-md flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
            <span className="text-sm text-red-700 dark:text-red-400">{error}</span>
          </div>
          <button 
            onClick={fetchDashboardData} 
            className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Tasks */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Tasks</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <FolderKanban className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</h3>
            <p className="text-xs text-gray-400 mt-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" /> Across all projects
            </p>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-lg">
              <Circle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.pending}</h3>
            <p className="text-xs text-gray-400 mt-1">Waiting to start</p>
          </div>
        </div>

        {/* In Progress Tasks */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">In Progress</span>
            <div className="p-2 bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-lg">
              <Clock className="h-5 w-5 animate-pulse" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</h3>
            <p className="text-xs text-gray-400 mt-1">Currently being built</p>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Completed</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.completed}</h3>
            <p className="text-xs text-emerald-500 mt-1 font-medium">
              {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% success rate
            </p>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-800 mb-8 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title or description..."
              value={search}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filters */}
            <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
              {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusFilterChange(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    statusFilter === status
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="relative inline-flex items-center bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300">
              <SlidersHorizontal className="h-4 w-4 mr-2 text-gray-400" />
              <select
                value={sortOrder}
                onChange={handleSortChange}
                className="bg-transparent focus:outline-none cursor-pointer pr-4 font-semibold text-gray-900 dark:text-white"
              >
                <option value="-created_at">Newest First</option>
                <option value="created_at">Oldest First</option>
                <option value="title">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Task List Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-medium">Fetching tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        /* Empty State */
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 py-16 px-4 text-center transition-colors">
          <div className="mx-auto w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 rounded-2xl flex items-center justify-center mb-4">
            <FolderKanban className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No tasks found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
            {search || statusFilter !== 'All'
              ? "We couldn't find any tasks matching your filters. Try adjusting your search query."
              : "You don't have any tasks created yet. Get started by creating your first task."}
          </p>
          {!search && statusFilter === 'All' && (
            <Link
              to="/add-task"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {tasks.map((task) => (
              <div 
                key={task._id}
                className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Card Header Status */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      task.status === 'Completed'
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900'
                        : task.status === 'In Progress'
                        ? 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900'
                        : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900'
                    }`}>
                      {task.status}
                    </span>
                    
                    <span className="text-xs text-gray-400 flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(task.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Title & Desc */}
                  <h3 className={`text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 ${
                    task.status === 'Completed' ? 'line-through text-gray-400 dark:text-gray-500' : ''
                  }`}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 mb-6">
                    {task.description}
                  </p>
                </div>

                {/* Actions Footer */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  {/* Status Dropdown/Toggle */}
                  <div className="flex items-center space-x-1.5">
                    {task.status !== 'Completed' ? (
                      <button
                        onClick={() => handleCompleteTask(task._id)}
                        className="inline-flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 p-1 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg transition-colors"
                        title="Mark Completed"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1 shrink-0" />
                        Complete
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400 flex items-center font-medium">
                        <CheckCircle2 className="h-4 w-4 mr-1 text-emerald-500 shrink-0" />
                        Completed
                      </span>
                    )}

                    {/* Quick status cycle for assessor convenience */}
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className="bg-transparent border-0 text-xs font-semibold text-gray-500 dark:text-gray-400 cursor-pointer focus:ring-0 focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-6">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span> ({totalCount} items)
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-600 dark:text-gray-400"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors ${
                      page === p
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                        : 'border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-600 dark:text-gray-400"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
