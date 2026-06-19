const Task = require('../models/Task');

// @desc    Get all user tasks (with search, filter, pagination, sorting)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10, sort = '-created_at' } = req.query;

    // Base query: scoped to current logged-in user
    const query = { user: req.user._id };

    // Status filter
    if (status && status !== 'All') {
      query.status = status;
    }

    // Search query (case-insensitive title/description search)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skipNum = (pageNum - 1) * limitNum;

    // Count matching tasks
    const totalTasks = await Task.countDocuments(query);

    // Get matching tasks
    const tasks = await Task.find(query)
      .sort(sort)
      .skip(skipNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      pagination: {
        total: totalTasks,
        pages: Math.ceil(totalTasks / limitNum),
        page: pageNum,
        limit: limitNum
      },
      data: tasks
    });
  } catch (error) {
    console.error('Get Tasks Error:', error.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Title validation
    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Task title is required' });
    }

    // Description validation (minimum 20 characters)
    if (!description || description.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Description is required and must be at least 20 characters long'
      });
    }

    // Status validation
    let taskStatus = 'Pending';
    if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
      taskStatus = status;
    }

    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),
      status: taskStatus,
      user: req.user._id
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Create Task Error:', error.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update a task (specifically status as requested, but general fields too)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { status, title, description } = req.body;

    // Check if task exists and belongs to the user
    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
    }

    // Perform updates
    const updates = {};
    
    if (status) {
      if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value' });
      }
      updates.status = status;
    }

    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({ success: false, message: 'Title cannot be empty' });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (description.trim().length < 20) {
        return res.status(400).json({
          success: false,
          message: 'Description must be at least 20 characters long'
        });
      }
      updates.description = description.trim();
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Update Task Error:', error.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete Task Error:', error.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Get dashboard statistics for user tasks
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const total = await Task.countDocuments({ user: userId });
    const pending = await Task.countDocuments({ user: userId, status: 'Pending' });
    const inProgress = await Task.countDocuments({ user: userId, status: 'In Progress' });
    const completed = await Task.countDocuments({ user: userId, status: 'Completed' });

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        completed
      }
    });
  } catch (error) {
    console.error('Get Stats Error:', error.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats
};
