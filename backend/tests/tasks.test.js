const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Task = require('../models/Task');
const jwt = require('jsonwebtoken');

// Mock Mongoose models
jest.mock('../models/User');
jest.mock('../models/Task');

describe('Mini Project Management Portal - API Tests (Mocked DB)', () => {
  const testUser = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123'
  };

  const mockToken = jwt.sign({ id: 'mockuser123' }, process.env.JWT_SECRET || 'supersecretkeyforprojectmanagementportal123');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // --- AUTH TESTS ---
  describe('Auth Endpoints', () => {
    it('should register a new user', async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue({
        _id: 'mockuser123',
        username: testUser.username,
        email: testUser.email
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.username).toEqual(testUser.username);
    });

    it('should reject registration if username or email exists', async () => {
      User.findOne.mockResolvedValue({ _id: 'existinguser' });

      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('exists');
    });

    it('should login an existing user', async () => {
      const mockMatchPassword = jest.fn().mockResolvedValue(true);
      User.findOne.mockResolvedValue({
        _id: 'mockuser123',
        username: testUser.username,
        email: testUser.email,
        matchPassword: mockMatchPassword
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should reject invalid credentials during login', async () => {
      User.findOne.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password'
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });

  // --- TASK TESTS ---
  describe('Task Endpoints (Protected)', () => {
    // Helper to mock auth verification middleware
    const setupAuth = () => {
      User.findById.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: 'mockuser123',
          username: testUser.username,
          email: testUser.email
        })
      });
    };

    it('should block unauthorized requests', async () => {
      const res = await request(app)
        .get('/api/tasks');

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });

    it('should create a new task when authorized', async () => {
      setupAuth();

      const newTask = {
        title: 'Complete mock assessment',
        description: 'Writing backend testing using Jest and Supertest in detail.',
        status: 'Pending'
      };

      Task.create.mockResolvedValue({
        _id: 'mocktask123',
        title: newTask.title,
        description: newTask.description,
        status: newTask.status,
        user: 'mockuser123',
        created_at: new Date()
      });

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send(newTask);

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toEqual(newTask.title);
    });

    it('should validate missing title and too short description', async () => {
      setupAuth();

      // Test title missing
      let res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({
          description: 'Writing backend testing using Jest and Supertest.'
        });
      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);

      // Test description too short
      res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({
          title: 'Valid Title',
          description: 'Short description'
        });
      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('at least 20 characters');
    });

    it('should fetch and filter user tasks', async () => {
      setupAuth();

      const mockTasks = [
        { _id: '1', title: 'Task Alpha', description: 'Description Alpha and details.', status: 'Pending', user: 'mockuser123', created_at: new Date() },
        { _id: '2', title: 'Task Beta', description: 'Description Beta and details.', status: 'In Progress', user: 'mockuser123', created_at: new Date() }
      ];

      Task.countDocuments.mockResolvedValue(2);
      
      const mockFind = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockTasks)
      };
      Task.find.mockReturnValue(mockFind);

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toEqual(2);
      expect(res.body.pagination.total).toEqual(2);
    });

    it('should update task status', async () => {
      setupAuth();

      const existingTask = { _id: 'mocktask123', title: 'Test Task', description: 'Description with sufficient characters.', status: 'Pending', user: 'mockuser123' };
      const updatedTask = { ...existingTask, status: 'Completed' };

      Task.findOne.mockResolvedValue(existingTask);
      Task.findByIdAndUpdate.mockResolvedValue(updatedTask);

      const res = await request(app)
        .put('/api/tasks/mocktask123')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({ status: 'Completed' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toEqual('Completed');
    });

    it('should delete a task', async () => {
      setupAuth();

      const existingTask = { _id: 'mocktask123', title: 'Test Task', description: 'Description with sufficient characters.', status: 'Pending', user: 'mockuser123' };

      Task.findOne.mockResolvedValue(existingTask);
      Task.findByIdAndDelete.mockResolvedValue(existingTask);

      const res = await request(app)
        .delete('/api/tasks/mocktask123')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('deleted');
    });

    it('should get task stats', async () => {
      setupAuth();

      Task.countDocuments
        .mockResolvedValueOnce(5) // total
        .mockResolvedValueOnce(2) // pending
        .mockResolvedValueOnce(2) // inProgress
        .mockResolvedValueOnce(1); // completed

      const res = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toEqual(5);
      expect(res.body.data.pending).toEqual(2);
      expect(res.body.data.inProgress).toEqual(2);
      expect(res.body.data.completed).toEqual(1);
    });
  });
});

