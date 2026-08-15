import { db, getNextTaskId, seedDatabase } from '../database.js';

export const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
export const ALLOWED_STATUSES = ['pending', 'completed'];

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

export function normalizeId(idParam) {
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

export const taskService = {
  getTasks: ({ status, priority, assignee, search, sortBy } = {}) => {
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      if (ALLOWED_STATUSES.includes(status.toLowerCase())) {
        query += ' AND status = ?';
        params.push(status.toLowerCase());
      }
    }

    if (priority && priority !== 'all') {
      if (ALLOWED_PRIORITIES.includes(priority.toLowerCase())) {
        query += ' AND priority = ?';
        params.push(priority.toLowerCase());
      }
    }

    if (assignee && assignee !== 'all') {
      query += ' AND assignee_name = ?';
      params.push(assignee.trim());
    }

    if (search && search.trim() !== '') {
      query += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ? OR id LIKE ?)';
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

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
    return rows.map(formatTask);
  },

  getTaskById: (id) => {
    const targetId = normalizeId(id);
    if (!targetId) return null;
    const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const row = stmt.get(targetId);
    return formatTask(row);
  },

  createTask: ({ title, priority, description = '', assignee_name = 'Unassigned', assignee_avatar = '#64748B', due_date = null, tags = [] }) => {
    // Business Rule 1: title is required and cannot be empty
    if (!title || typeof title !== 'string' || !title.trim()) {
      const err = new Error('Title is required and cannot be empty');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
    }

    if (title.trim().length > 200) {
      const err = new Error('Title exceeds maximum allowed length of 200 characters');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
    }

    // Business Rule 2: priority is required and must be low, medium, or high
    if (!priority || typeof priority !== 'string') {
      const err = new Error('Priority must be low, medium, or high');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
    }

    const normalizedPriority = priority.toLowerCase().trim();
    if (!ALLOWED_PRIORITIES.includes(normalizedPriority)) {
      const err = new Error('Priority must be low, medium, or high');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
    }

    // Business Rule 3: Every new task starts with status pending
    const status = 'pending';
    const progress = 0;

    // Business Rule 5: Server generates id and createdAt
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
    const created = getStmt.get(id);
    return formatTask(created);
  },

  updateTaskStatus: (id, { status, progress }) => {
    const targetId = normalizeId(id);
    const existing = taskService.getTaskById(targetId);
    if (!existing) {
      const err = new Error(`Task ${targetId || id} not found`);
      err.code = 'NOT_FOUND';
      err.status = 404;
      throw err;
    }

    if (!status || typeof status !== 'string') {
      const err = new Error('Status is required and must be pending or completed');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
    }

    const normalizedStatus = status.toLowerCase().trim();
    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      const err = new Error('Status must be pending or completed');
      err.code = 'VALIDATION_ERROR';
      err.status = 400;
      throw err;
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
    return taskService.getTaskById(targetId);
  },

  updateTask: (id, { title, priority, status, description = '', assignee_name = 'Unassigned', assignee_avatar = '#64748B', due_date = null, progress, tags = [] }) => {
    const targetId = normalizeId(id);
    const existing = taskService.getTaskById(targetId);
    if (!existing) {
      const err = new Error(`Task ${targetId || id} not found`);
      err.code = 'NOT_FOUND';
      err.status = 404;
      throw err;
    }

    let updatedTitle = existing.title;
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        const err = new Error('Title cannot be empty');
        err.code = 'VALIDATION_ERROR';
        err.status = 400;
        throw err;
      }
      updatedTitle = title.trim();
    }

    let updatedPriority = existing.priority;
    if (priority !== undefined) {
      if (typeof priority !== 'string' || !ALLOWED_PRIORITIES.includes(priority.toLowerCase().trim())) {
        const err = new Error('Priority must be low, medium, or high');
        err.code = 'VALIDATION_ERROR';
        err.status = 400;
        throw err;
      }
      updatedPriority = priority.toLowerCase().trim();
    }

    let updatedStatus = existing.status;
    if (status !== undefined) {
      if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status.toLowerCase().trim())) {
        const err = new Error('Status must be pending or completed');
        err.code = 'VALIDATION_ERROR';
        err.status = 400;
        throw err;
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

    return taskService.getTaskById(targetId);
  },

  deleteTask: (id) => {
    const targetId = normalizeId(id);
    const existing = taskService.getTaskById(targetId);
    if (!existing) {
      const err = new Error(`Task ${targetId || id} not found`);
      err.code = 'NOT_FOUND';
      err.status = 404;
      throw err;
    }

    const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    deleteStmt.run(targetId);
    return { id: targetId, deleted: true };
  },

  getStats: () => {
    const allTasks = taskService.getTasks();
    const todayStr = new Date().toISOString().split('T')[0];

    const total = allTasks.length;
    const pending = allTasks.filter(t => t.status === 'pending').length;
    const completed = allTasks.filter(t => t.status === 'completed').length;
    const completion_rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const overdue = allTasks.filter(t => t.status !== 'completed' && t.due_date && t.due_date < todayStr).length;
    const high = allTasks.filter(t => t.status !== 'completed' && t.priority === 'high').length;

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

    return {
      total,
      pending,
      completed,
      completion_rate,
      overdue,
      high,
      by_priority,
      by_assignee
    };
  },

  resetDemoData: () => {
    seedDatabase();
    return { message: 'Database reset to demo state with rich sample tasks' };
  }
};
