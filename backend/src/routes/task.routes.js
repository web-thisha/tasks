import express from 'express';
import { taskController } from '../controllers/task.controller.js';

const router = express.Router();

// Required REST API endpoints
router.get('/tasks', taskController.getTasks);
router.get('/tasks/:id', taskController.getTaskById);
router.post('/tasks', taskController.createTask);
router.patch('/tasks/:id/status', taskController.updateTaskStatus);
router.put('/tasks/:id', taskController.updateTask);
router.delete('/tasks/:id', taskController.deleteTask);

// Supportive KPI stats and Demo Seed endpoints
router.get('/stats', taskController.getStats);
router.post('/seed', taskController.resetDemoData);

export default router;
