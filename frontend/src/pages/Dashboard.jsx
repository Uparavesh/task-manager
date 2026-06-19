import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';

import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trash2, 
  SlidersHorizontal, 
  FolderKanban, 
  Plus, 
  AlertCircle,
  TrendingUp,
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  User,
  LayoutGrid,
  List as ListIcon,
  KanbanSquare
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

const Dashboard = ({ searchVal }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters & Tabs State
  const [viewTab, setViewTab] = useState('grid'); // 'grid' (Over View), 'table' (List), 'board' (Board)
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('-created_at');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch tasks and statistics
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const tasksRes = await taskService.getTasks({
        status: statusFilter,
        search: searchVal,
        sort: sortOrder,
        page: page,
        limit: viewTab === 'board' ? 100 : 6 // fetch more for board view
      });

      if (tasksRes.success) {
        setTasks(tasksRes.data);
        setTotalPages(tasksRes.pagination.pages);
        setTotalCount(tasksRes.pagination.total);
      }

      const statsRes = await taskService.getStats();
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchVal, sortOrder, page, viewTab]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Reset page when sorting changes
  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setPage(1);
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

  // Helper: Get task progress percentage
  const getProgressPercentage = (status) => {
    if (status === 'Completed') return 100;
    if (status === 'In Progress') return 55;
    return 15;
  };

  // Helper: Get mock task tag/category
  const getTaskCategory = (title) => {
    const lower = title.toLowerCase();
    if (lower.includes('api') || lower.includes('backend') || lower.includes('server')) {
      return 'Backend API';
    }
    if (lower.includes('css') || lower.includes('ui') || lower.includes('design') || lower.includes('login')) {
      return 'UI/UX Design';
    }
    if (lower.includes('test') || lower.includes('jest') || lower.includes('unit')) {
      return 'Testing';
    }
    return 'Web Development';
  };

  // Helper: Calculate days left mock
  const getDaysLeft = (task) => {
    if (task.status === 'Completed') return 'Completed';
    // Mock days left based on title hash or id
    const hash = task._id.charCodeAt(0) % 15 + 1;
    return `${hash} days left`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
      
      {error && (
        <div className="bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
            <span className="text-sm text-red-700 dark:text-red-400">{error}</span>
          </div>
          <button onClick={fetchDashboardData} className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline">
            Retry
          </button>
        </div>
      )}

      {/* View Tabs & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 dark:border-gray-800 pb-3 gap-4">
        {/* Navigation Tabs */}
        <div className="flex space-x-1">
          {[
            { id: 'grid', label: 'Over View', icon: LayoutGrid },
            { id: 'table', label: 'List', icon: ListIcon },
            { id: 'board', label: 'Board', icon: KanbanSquare }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewTab(tab.id)}
              className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                viewTab === tab.id
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/30'
              }`}
            >
              <tab.icon className="h-4.5 w-4.5 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action Button */}
        <div className="flex items-center space-x-3 shrink-0 self-end sm:self-auto">
          {/* Quick status sorting on UI */}
          <div className="relative inline-flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 shadow-sm">
            <SlidersHorizontal className="h-3.5 w-3.5 mr-2 text-gray-400" />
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

          <RouterLink
            to="/add-task"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl shadow-md text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            ADD TASK
          </RouterLink>
        </div>
      </div>

      {/* Statistics Cards - Minimalist Desaturated Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Total Task', count: stats.total, iconColor: 'text-slate-500 bg-slate-50 dark:bg-slate-950/40', icon: FolderKanban },
          { label: 'Pending Task', count: stats.pending, iconColor: 'text-amber-500/80 bg-amber-50/50 dark:bg-amber-950/20', icon: Circle },
          { label: 'In Progress Task', count: stats.inProgress, iconColor: 'text-sky-500/80 bg-sky-50/50 dark:bg-sky-950/20', icon: Clock },
          { label: 'Completed Task', count: stats.completed, iconColor: 'text-emerald-500/80 bg-emerald-50/50 dark:bg-emerald-950/20', icon: CheckCircle2 }
        ].map((card, i) => (
          <div 
            key={i} 
            className="p-5 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">{card.label}</span>
              <div className={`p-2 rounded-xl ${card.iconColor}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-5">
              <h3 className="text-4xl font-bold tracking-tight text-gray-800 dark:text-gray-100">{card.count}</h3>
              <p className="text-xxs text-gray-400 dark:text-gray-500 mt-1">Task Manager Portal</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sub Filter tabs for task list */}
      {viewTab !== 'board' && (
        <div className="flex items-center space-x-1.5 bg-gray-150/60 dark:bg-gray-850 p-1 rounded-xl w-fit">
          {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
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
      )}

      {/* Task List Rendering based on tabs */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-medium">Fetching tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-800 py-16 px-4 text-center">
          <div className="mx-auto w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 rounded-2xl flex items-center justify-center mb-4">
            <FolderKanban className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No tasks found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
            We couldn't find any tasks matching your filters. Try checking different status types.
          </p>
        </div>
      ) : (
        <>
          {/* Over View - Card Grid View */}
          {viewTab === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => {
                const progress = getProgressPercentage(task.status);
                const category = getTaskCategory(task.title);
                const daysLeft = getDaysLeft(task);
                
                return (
                  <div 
                    key={task._id}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200/50 dark:border-gray-800 transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      {/* Card Header: Date & Menu */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-gray-400 font-medium flex items-center">
                          <Calendar className="h-3.5 w-3.5 mr-1" />
                          {new Date(task.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        
                        <button className="p-1 text-gray-400 hover:text-gray-650 dark:hover:text-gray-205 rounded-lg">
                          <MoreVertical className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      {/* Title & Tag */}
                      <h3 className="text-base font-bold text-gray-800 dark:text-gray-150 mb-1 leading-snug hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors">
                        {task.title}
                      </h3>
                      <span className="text-xs font-semibold text-gray-400 mb-4 block uppercase tracking-wider">
                        {category}
                      </span>
                      
                      <p className="text-sm text-gray-500 dark:text-gray-450 line-clamp-3 mb-6">
                        {task.description}
                      </p>

                      {/* Progress Bar matching Ongoing Tasks */}
                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-gray-400">Progress</span>
                          <span className="text-gray-600 dark:text-gray-400">{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              task.status === 'Completed'
                                ? 'bg-emerald-450/80 dark:bg-emerald-500/70'
                                : task.status === 'In Progress'
                                ? 'bg-indigo-500/80 dark:bg-indigo-400/70'
                                : 'bg-amber-450/80 dark:bg-amber-500/70'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                      {/* Left Side: Deadline badge */}
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xxs font-semibold bg-gray-50 dark:bg-gray-850 text-gray-500 dark:text-gray-400">
                        {daysLeft}
                      </span>

                      {/* Right Side: Action Buttons */}
                      <div className="flex items-center space-x-2">
                        {task.status === 'Pending' && (
                          <button
                            onClick={() => handleStatusChange(task._id, 'In Progress')}
                            className="px-3 py-1.5 bg-white dark:bg-gray-850 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-650 dark:text-gray-300 rounded-xl text-xxs font-bold transition-all shadow-sm"
                          >
                            Start Task
                          </button>
                        )}
                        {task.status === 'In Progress' && (
                          <button
                            onClick={() => handleStatusChange(task._id, 'Completed')}
                            className="px-3 py-1.5 bg-white dark:bg-gray-850 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-650 dark:text-gray-300 rounded-xl text-xxs font-bold transition-all shadow-sm"
                          >
                            Complete
                          </button>
                        )}
                        {task.status === 'Completed' && (
                          <span className="text-xxs text-gray-400 dark:text-gray-500 font-bold flex items-center">
                            <CheckCircle2 className="h-4 w-4 mr-1 shrink-0 text-emerald-500/80" /> Done
                          </span>
                        )}

                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-800 transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* List - Table View */}
          {viewTab === 'table' && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-800 overflow-hidden transition-colors">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-850/50 border-b border-gray-150 dark:border-gray-850">
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Title</th>
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Category</th>
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Status</th>
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Created Date</th>
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Progress</th>
                      <th className="p-4 text-xs font-bold uppercase text-gray-400 tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 dark:divide-gray-850">
                    {tasks.map((task) => (
                      <tr key={task._id} className="hover:bg-gray-50/55 dark:hover:bg-gray-850/30 transition-all">
                        <td className="p-4">
                          <span className={`text-sm font-bold text-gray-900 dark:text-white ${task.status === 'Completed' ? 'line-through opacity-55' : ''}`}>
                            {task.title}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-semibold text-gray-400">{getTaskCategory(task.title)}</span>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-bold uppercase border ${
                            task.status === 'Completed'
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900'
                              : task.status === 'In Progress'
                              ? 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900'
                              : 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900'
                          }`}>
                            {task.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(task.created_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="w-24 bg-gray-150 dark:bg-gray-800 rounded-full h-1.5">
                            <div 
                              className={`h-1.5 rounded-full ${
                                task.status === 'Completed' ? 'bg-emerald-500' : task.status === 'In Progress' ? 'bg-indigo-600' : 'bg-amber-500'
                              }`}
                              style={{ width: `${getProgressPercentage(task.status)}%` }}
                            />
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center justify-end space-x-3">
                            {task.status === 'Pending' && (
                              <button
                                onClick={() => handleStatusChange(task._id, 'In Progress')}
                                className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-650 dark:text-indigo-400 hover:bg-indigo-100 rounded-lg text-xxs font-bold transition-all animate-pulse"
                              >
                                Start
                              </button>
                            )}
                            {task.status === 'In Progress' && (
                              <button
                                onClick={() => handleStatusChange(task._id, 'Completed')}
                                className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-650 dark:text-emerald-400 hover:bg-emerald-100 rounded-lg text-xxs font-bold transition-all"
                              >
                                Complete
                              </button>
                            )}
                            {task.status === 'Completed' && (
                              <span className="text-xxs text-emerald-550 dark:text-emerald-400 font-bold flex items-center">
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Done
                              </span>
                            )}
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Board - Kanban Board View */}
          {viewTab === 'board' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Pending', 'In Progress', 'Completed'].map((status) => {
                const columnTasks = tasks.filter(t => t.status === status);
                return (
                  <div key={status} className="bg-gray-100/70 dark:bg-gray-900/60 rounded-2xl p-5 border border-gray-200/50 dark:border-gray-800/80">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{status}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 shadow-sm">
                        {columnTasks.length}
                      </span>
                    </div>

                    {/* Task Stack */}
                    <div className="space-y-4 max-h-[calc(100vh-22rem)] overflow-y-auto pr-1">
                      {columnTasks.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-xs border border-dashed border-gray-300 dark:border-gray-800 rounded-xl bg-white/50 dark:bg-gray-900/30">
                          Empty column
                        </div>
                      ) : (
                        columnTasks.map(task => (
                          <div key={task._id} className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-gray-200/60 dark:border-gray-800 transition-all hover:shadow-md">
                            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1 leading-snug line-clamp-1">{task.title}</h4>
                            <p className="text-xxs font-semibold text-gray-400 uppercase mb-3">{getTaskCategory(task.title)}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{task.description}</p>
                            <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-850">
                              <span className="text-xxs text-gray-400">{getDaysLeft(task)}</span>
                              
                              {/* Quick Move Trigger buttons */}
                              <div className="flex items-center space-x-1.5">
                                {status !== 'Completed' && (
                                  <button
                                    onClick={() => handleStatusChange(task._id, status === 'Pending' ? 'In Progress' : 'Completed')}
                                    className="p-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg text-xxs font-bold hover:bg-indigo-100 transition-colors"
                                    title="Move Forward"
                                  >
                                    Move
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteTask(task._id)}
                                  className="p-1 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-850"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {viewTab !== 'board' && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-6">
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Showing page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span> ({totalCount} items)
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-850 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-650 dark:text-gray-450"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                      page === p
                        ? 'bg-indigo-650 text-white dark:bg-indigo-500'
                        : 'border border-gray-300 dark:border-gray-750 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-850 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-650 dark:text-gray-450"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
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
