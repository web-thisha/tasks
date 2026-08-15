import express from 'express';
import { db } from '../database.js';

const router = express.Router();

// GET /api/members - List all team members
router.get('/members', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM members ORDER BY name ASC');
    const members = stmt.all();
    res.json({ success: true, members });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ success: false, error: 'Internal server error fetching members' });
  }
});

// POST /api/members - Add new team member
router.post('/members', (req, res) => {
  try {
    const { name, role = 'Team Member', avatar_color = '#3B82F6' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Member name is required' });
    }

    const trimmedName = name.trim();
    const initials = trimmedName
      .split(' ')
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const insertStmt = db.prepare(`
      INSERT INTO members (name, role, avatar_color, avatar_initials)
      VALUES (?, ?, ?, ?)
    `);

    const result = insertStmt.run(trimmedName, role.trim(), avatar_color, initials);
    const getStmt = db.prepare('SELECT * FROM members WHERE id = ?');
    const newMember = getStmt.get(result.lastInsertRowid);

    res.status(201).json({ success: true, member: newMember });
  } catch (error) {
    console.error('Error creating member:', error);
    res.status(500).json({ success: false, error: 'Member already exists or internal server error' });
  }
});

export default router;
