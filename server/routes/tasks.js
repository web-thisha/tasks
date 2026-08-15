import express from 'express';
import { db, getNextTaskId, seedDatabase } from '../database.js';

const router = express.Router();

// Allowed values per Business Rules
const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
const ALLOWED_STATUSES = ['pending', 'completed'];

// Helper to format task object according to the exact data structure
function formatTask(row) {
  if (!row) return null;
  let parsedTags = [];
  try {
    parsedTags = typeof row.tags === 'string' ? JSON.parse(row.tags) : (row.tags || []);
  } catch {
    parsedTags = [];
  }

  return {
    id: row.id,
    title: row.title,
    priority: row.priority,
    status: row.status,
    createdAt: row.createdAt || row.created_at,
    description: row.description || '',
    assignee_name: row.assignee_name || 'Unassigned',
    assignee_avatar: row.assignee_avatar || '#64748B',
    due_date: row.due_date || null,
    progress: row.progress || 0,
    tags: parsedTags,
    updatedAt: row.updatedAt || row.updated_at
  };
}

// Helper to normalize task ID parameter (e.g. "1001" -> "TSK-1001", "TSK-1001" -> "TSK-1001")
function normalizeId(idParam) {
  if (!idParam) return null;
  const str = String(idParam).trim();
  if (str.toUpperCase().startsWith('TSK-')) {
    return str.toUpperCase();
  }
  const numeric = parseInt(str, 10);
  if (!isNaN(numeric)) {
    return `TSK-${numeric}`;
  }
  return str;
}

// GET /api/tasks - Return tasks list
router.get('/tasks', (req, res) => {
  try {
    const { status, priority, assignee, search, sortBy } = req.query;

    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    // Filter by status if valid
    if (status && status !== 'all') {
      if (ALLOWED_STATUSES.includes(status.toLowerCase())) {
        query += ' AND status = ?';
        params.push(status.toLowerCase());
      }
    }

    // Filter by priority if valid
    if (priority && priority !== 'all') {
      if (ALLOWED_PRIORITIES.includes(priority.toLowerCase())) {
        query += ' AND priority = ?';
        params.push(priority.toLowerCase());
      }
    }

    // Filter by assignee
    if (assignee && assignee !== 'all') {
      query += ' AND assignee_name = ?';
      params.push(assignee.trim());
    }

    // Live search pattern
    if (search && search.trim() !== '') {
      query += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ? OR id LIKE ?)';
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Sort order
    switch (sortBy) {
      case 'due_date_asc':
        query += ' ORDER BY CASE WHEN due_date IS NULL OR due_date = "" THEN 1 ELSE 0 END, due_date ASC, createdAt DESC';
        break;
      case 'due_date_desc':
        query += ' ORDER BY CASE WHEN due_date IS NULL OR due_date = "" THEN 1 ELSE 0 END, due_date DESC, createdAt DESC';
        break;
      case 'priority_desc':
        query += ` ORDER BY 
          CASE priority 
            WHEN 'high' THEN 1 
            WHEN 'medium' THEN 2 
            WHEN 'low' THEN 3 
            ELSE 4 
          END ASC, createdAt DESC`;
        break;
      case 'created_asc':
        query += ' ORDER BY createdAt ASC';
        break;
      case 'title_asc':
        query += ' ORDER BY title COLLATE NOCASE ASC';
        break;
      case 'created_desc':
      default:
        query += ' ORDER BY createdAt DESC';
        break;
    }

    const stmt = db.prepare(query);
    const rows = stmt.all(...params);
    const formatted = rows.map(formatTask);

    res.json({
      data: formatted,
      tasks: formatted,
      count: formatted.length,
      success: true
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while fetching tasks'
      },
      success: false
    });
  }
});

// GET /api/tasks/:id - Return single task
router.get('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const targetId = normalizeId(id);

    if (!targetId) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid task ID provided'
        },
        success: false
      });
    }

    const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const task = stmt.get(targetId);

    // Business Rule 7: A task ID that does not exist must return HTTP 404
    if (!task) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `Task ${targetId} not found`
        },
        success: false
      });
    }

    const formatted = formatTask(task);
    res.json({
      data: formatted,
      task: formatted,
      success: true
    });
  } catch (error) {
    console.error('Error fetching task by ID:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while fetching task'
      },
      success: false
    });
  }
});

// POST /api/tasks - Create task with exact Response Formats
router.post('/tasks', (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== 'object') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request body must be a valid JSON object'
        },
        success: false
      });
    }

    const {
      title,
      priority,
      description = '',
      assignee_name = 'Unassigned',
      assignee_avatar = '#64748B',
      due_date = null,
      tags = []
    } = body;

    // Validation: title required
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Title is required and cannot be empty'
        },
        success: false
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Title exceeds maximum allowed length of 200 characters'
        },
        success: false
      });
    }

    // Validation: priority required and must be low, medium, or high
    if (!priority || typeof priority !== 'string') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Priority must be low, medium, or high'
        },
        success: false
      });
    }

    const normalizedPriority = priority.toLowerCase().trim();
    if (!ALLOWED_PRIORITIES.includes(normalizedPriority)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Priority must be low, medium, or high'
        },
        success: false
      });
    }

    // Business Rule: Every new task starts with status pending
    const status = 'pending';
    const progress = 0;

    // Server generated id & createdAt
    const id = getNextTaskId();
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    let safeDueDate = null;
    if (due_date && typeof due_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(due_date.trim())) {
      safeDueDate = due_date.trim();
    }

    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags.map(t => String(t).trim()).filter(Boolean) : []);

    const stmt = db.prepare(`
      INSERT INTO tasks (id, title, priority, status, createdAt, description, assignee_name, assignee_avatar, due_date, progress, tags, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      title.trim(),
      normalizedPriority,
      status,
      createdAt,
      typeof description === 'string' ? description.trim() : '',
      typeof assignee_name === 'string' && assignee_name.trim() ? assignee_name.trim() : 'Unassigned',
      typeof assignee_avatar === 'string' ? assignee_avatar : '#64748B',
      safeDueDate,
      progress,
      tagsJson,
      updatedAt
    );

    const getStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const createdTask = getStmt.get(id);
    const formatted = formatTask(createdTask);

    // Business Rule 8 & Response Format: HTTP 201 with data object
    res.status(201).json({
      data: formatted,
      task: formatted,
      success: true
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while creating task'
      },
      success: false
    });
  }
});

// PUT /api/tasks/:id - Full update
router.put('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const targetId = normalizeId(id);

    const existingStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const existing = existingStmt.get(targetId);
    
    if (!existing) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `Task ${targetId || id} not found`
        },
        success: false
      });
    }

    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request body must be a valid JSON object'
        },
        success: false
      });
    }

    const {
      title,
      priority,
      status,
      description = '',
      assignee_name = 'Unassigned',
      assignee_avatar = '#64748B',
      due_date = null,
      progress,
      tags = []
    } = body;

    let updatedTitle = existing.title;
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Title cannot be empty'
          },
          success: false
        });
      }
      updatedTitle = title.trim();
    }

    let updatedPriority = existing.priority;
    if (priority !== undefined) {
      if (typeof priority !== 'string' || !ALLOWED_PRIORITIES.includes(priority.toLowerCase().trim())) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Priority must be low, medium, or high'
          },
          success: false
        });
      }
      updatedPriority = priority.toLowerCase().trim();
    }

    let updatedStatus = existing.status;
    if (status !== undefined) {
      if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status.toLowerCase().trim())) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Status must be pending or completed'
          },
          success: false
        });
      }
      updatedStatus = status.toLowerCase().trim();
    }

    let taskProgress = progress !== undefined ? Number(progress) : (updatedStatus === 'completed' ? 100 : (existing.progress || 0));
    if (isNaN(taskProgress) || taskProgress < 0) taskProgress = 0;
    if (taskProgress > 100) taskProgress = 100;
    if (updatedStatus === 'completed') taskProgress = 100;
    else if (updatedStatus === 'pending' && taskProgress === 100) taskProgress = 0;

    let safeDueDate = null;
    if (due_date && typeof due_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(due_date.trim())) {
      safeDueDate = due_date.trim();
    }

    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags.map(t => String(t).trim()).filter(Boolean) : []);
    const updatedAt = new Date().toISOString();

    const updateStmt = db.prepare(`
      UPDATE tasks
      SET title = ?,
          priority = ?,
          status = ?,
          description = ?,
          assignee_name = ?,
          assignee_avatar = ?,
          due_date = ?,
          progress = ?,
          tags = ?,
          updatedAt = ?
      WHERE id = ?
    `);

    updateStmt.run(
      updatedTitle,
      updatedPriority,
      updatedStatus,
      typeof description === 'string' ? description.trim() : '',
      typeof assignee_name === 'string' && assignee_name.trim() ? assignee_name.trim() : 'Unassigned',
      typeof assignee_avatar === 'string' ? assignee_avatar : '#64748B',
      safeDueDate,
      taskProgress,
      tagsJson,
      updatedAt,
      targetId
    );

    const updatedTask = existingStmt.get(targetId);
    const formatted = formatTask(updatedTask);

    res.json({
      data: formatted,
      task: formatted,
      success: true
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while updating task'
      },
      success: false
    });
  }
});

// PATCH /api/tasks/:id/status - Update task status
router.patch('/tasks/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const targetId = normalizeId(id);

    const existingStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const existing = existingStmt.get(targetId);

    // Business Rule 7: Missing task ID returns 404
    if (!existing) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `Task ${targetId || id} not found`
        },
        success: false
      });
    }

    const { status, progress } = req.body || {};

    if (!status || typeof status !== 'string') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Status is required and must be pending or completed'
        },
        success: false
      });
    }

    const normalizedStatus = status.toLowerCase().trim();

    // Business Rule 4: Allowed status values: pending and completed
    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Status must be pending or completed'
        },
        success: false
      });
    }

    let taskProgress = progress !== undefined ? Number(progress) : (normalizedStatus === 'completed' ? 100 : 0);
    if (isNaN(taskProgress) || taskProgress < 0) taskProgress = 0;
    if (taskProgress > 100) taskProgress = 100;
    if (normalizedStatus === 'completed') taskProgress = 100;
    else if (normalizedStatus === 'pending' && taskProgress === 100) taskProgress = 0;

    const updatedAt = new Date().toISOString();

    const updateStmt = db.prepare(`
      UPDATE tasks
      SET status = ?,
          progress = ?,
          updatedAt = ?
      WHERE id = ?
    `);

    updateStmt.run(normalizedStatus, taskProgress, updatedAt, targetId);

    const updatedTask = existingStmt.get(targetId);
    const formatted = formatTask(updatedTask);

    res.json({
      data: formatted,
      task: formatted,
      success: true
    });
  } catch (error) {
    console.error('Error patching task status:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while updating status'
      },
      success: false
    });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const targetId = normalizeId(id);

    const existingStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const existing = existingStmt.get(targetId);

    if (!existing) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `Task ${targetId || id} not found`
        },
        success: false
      });
    }

    const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    deleteStmt.run(targetId);

    res.json({
      data: { id: targetId, deleted: true },
      deletedId: targetId,
      success: true
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while deleting task'
      },
      success: false
    });
  }
});

// GET /api/stats - Dashboard analytics
router.get('/stats', (req, res) => {
  try {
    const allTasks = db.prepare('SELECT * FROM tasks').all();
    const todayStr = new Date().toISOString().split('T')[0];

    const total = allTasks.length;
    const pending = allTasks.filter(t => t.status === 'pending').length;
    const completed = allTasks.filter(t => t.status === 'completed').length;
    const completion_rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const overdue = allTasks.filter(t => {
      return t.status !== 'completed' && t.due_date && t.due_date < todayStr;
    }).length;

    const high = allTasks.filter(t => {
      return t.status !== 'completed' && t.priority === 'high';
    }).length;

    const by_priority = {
      high: allTasks.filter(t => t.priority === 'high').length,
      medium: allTasks.filter(t => t.priority === 'medium').length,
      low: allTasks.filter(t => t.priority === 'low').length,
    };

    const by_assignee = {};
    for (const t of allTasks) {
      const name = t.assignee_name || 'Unassigned';
      if (!by_assignee[name]) {
        by_assignee[name] = { total: 0, completed: 0, pending: 0, avatar: t.assignee_avatar };
      }
      by_assignee[name].total += 1;
      if (t.status === 'completed') by_assignee[name].completed += 1;
      else by_assignee[name].pending += 1;
    }

    const statsData = {
      total,
      pending,
      completed,
      completion_rate,
      overdue,
      high,
      by_priority,
      by_assignee
    };

    res.json({
      data: statsData,
      stats: statsData,
      success: true
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error while computing stats'
      },
      success: false
    });
  }
});

// POST /api/seed - Reset sample data
router.post('/seed', (req, res) => {
  try {
    seedDatabase();
    res.json({
      data: { message: 'Database reset to demo state with rich sample tasks' },
      success: true
    });
  } catch (error) {
    console.error('Error resetting database:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to reset database'
      },
      success: false
    });
  }
});

export default router;
