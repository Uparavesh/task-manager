const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [20, 'Description must be at least 20 characters']
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  // Also enable standard mongoose timestamps (createdAt, updatedAt) for convenience
  timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
});

const MongooseTaskModel = mongoose.model('Task', TaskSchema);

// Wrap Mongoose model with Proxy to dynamically swap with JSON fallback DB on startup
const TaskProxy = new Proxy(MongooseTaskModel, {
  get(target, prop) {
    if (process.env.DB_FALLBACK === 'true') {
      const { MockTask } = require('../config/fallbackDb');
      return MockTask[prop];
    }
    return target[prop];
  }
});

module.exports = TaskProxy;

