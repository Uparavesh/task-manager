const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../data/db.json');

// Ensure directory and JSON file exist
const ensureDbFile = () => {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ users: [], tasks: [] }, null, 2));
  }
};

const readDb = () => {
  ensureDbFile();
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [], tasks: [] };
  }
};

const writeDb = (data) => {
  ensureDbFile();
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

const generateId = () => Math.random().toString(36).substring(2, 9);

const MockUser = {
  findOne: async (query) => {
    const db = readDb();
    const user = db.users.find(u => {
      if (query.email && u.email === query.email.toLowerCase()) return true;
      if (query.username && u.username === query.username) return true;
      if (query.$or) {
        return query.$or.some(q => {
          if (q.email && u.email === q.email.toLowerCase()) return true;
          if (q.username && u.username === q.username) return true;
          return false;
        });
      }
      return false;
    });

    if (user) {
      // Attach matchPassword method to match mongoose model behavior
      return {
        ...user,
        matchPassword: async function(enteredPassword) {
          return await bcrypt.compare(enteredPassword, this.password);
        }
      };
    }
    return null;
  },
  create: async (userData) => {
    const db = readDb();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const newUser = {
      _id: generateId(),
      username: userData.username,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    return {
      ...newUser,
      matchPassword: async function(enteredPassword) {
        return await bcrypt.compare(enteredPassword, this.password);
      }
    };
  },
  findById: (id) => {
    const db = readDb();
    const userIdStr = id ? id.toString() : '';
    const user = db.users.find(u => u._id === userIdStr);
    
    return {
      select: async (fieldsString) => {
        if (!user) return null;
        const copy = { ...user };
        if (fieldsString && fieldsString.includes('-password')) {
          delete copy.password;
        }
        return copy;
      }
    };
  }
};

const MockTask = {
  countDocuments: async (query) => {
    const db = readDb();
    const userIdStr = query.user ? query.user.toString() : '';
    
    return db.tasks.filter(t => {
      // User scope check
      if (t.user !== userIdStr) return false;
      
      // Status filter
      if (query.status && query.status !== 'All' && t.status !== query.status) return false;
      
      // Search filter
      if (query.$or) {
        const titleRegexQ = query.$or.find(q => q.title);
        const descRegexQ = query.$or.find(q => q.description);
        
        const titleSearch = titleRegexQ ? titleRegexQ.title.$regex : '';
        const descSearch = descRegexQ ? descRegexQ.description.$regex : '';
        
        const matchTitle = titleSearch && t.title.toLowerCase().includes(titleSearch.toLowerCase());
        const matchDesc = descSearch && t.description.toLowerCase().includes(descSearch.toLowerCase());
        
        if (!matchTitle && !matchDesc) return false;
      }
      
      return true;
    }).length;
  },
  find: (query) => {
    const db = readDb();
    const userIdStr = query.user ? query.user.toString() : '';

    let filtered = db.tasks.filter(t => {
      if (t.user !== userIdStr) return false;
      if (query.status && query.status !== 'All' && t.status !== query.status) return false;
      
      if (query.$or) {
        const titleRegexQ = query.$or.find(q => q.title);
        const descRegexQ = query.$or.find(q => q.description);
        
        const titleSearch = titleRegexQ ? titleRegexQ.title.$regex : '';
        const descSearch = descRegexQ ? descRegexQ.description.$regex : '';
        
        const matchTitle = titleSearch && t.title.toLowerCase().includes(titleSearch.toLowerCase());
        const matchDesc = descSearch && t.description.toLowerCase().includes(descSearch.toLowerCase());
        
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });

    const chain = {
      sort: (sortStr) => {
        const field = sortStr.startsWith('-') ? sortStr.substring(1) : sortStr;
        const multiplier = sortStr.startsWith('-') ? -1 : 1;
        
        filtered.sort((a, b) => {
          if (field === 'created_at' || field === 'createdAt') {
            return (new Date(a.created_at) - new Date(b.created_at)) * multiplier;
          }
          const valA = a[field] ? a[field].toString().toLowerCase() : '';
          const valB = b[field] ? b[field].toString().toLowerCase() : '';
          if (valA < valB) return -1 * multiplier;
          if (valA > valB) return 1 * multiplier;
          return 0;
        });
        return chain;
      },
      skip: (skipVal) => {
        filtered = filtered.slice(skipVal);
        return chain;
      },
      limit: async (limitVal) => {
        return filtered.slice(0, limitVal);
      }
    };
    return chain;
  },
  create: async (taskData) => {
    const db = readDb();
    const newTask = {
      _id: generateId(),
      title: taskData.title,
      description: taskData.description,
      status: taskData.status || 'Pending',
      user: taskData.user ? taskData.user.toString() : '',
      created_at: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.tasks.push(newTask);
    writeDb(db);
    return newTask;
  },
  findOne: async (query) => {
    const db = readDb();
    const taskIdStr = query._id ? query._id.toString() : '';
    const userIdStr = query.user ? query.user.toString() : '';

    return db.tasks.find(t => t._id === taskIdStr && t.user === userIdStr) || null;
  },
  findByIdAndUpdate: async (id, updateQuery, options) => {
    const db = readDb();
    const taskIdStr = id ? id.toString() : '';
    const idx = db.tasks.findIndex(t => t._id === taskIdStr);
    
    if (idx === -1) return null;
    
    const updates = updateQuery.$set || updateQuery;
    db.tasks[idx] = {
      ...db.tasks[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    writeDb(db);
    return db.tasks[idx];
  },
  findByIdAndDelete: async (id) => {
    const db = readDb();
    const taskIdStr = id ? id.toString() : '';
    const idx = db.tasks.findIndex(t => t._id === taskIdStr);
    
    if (idx === -1) return null;
    
    const deleted = db.tasks.splice(idx, 1)[0];
    writeDb(db);
    return deleted;
  }
};

module.exports = {
  MockUser,
  MockTask
};
