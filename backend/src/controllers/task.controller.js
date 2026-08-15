import { taskService } from '../services/task.service.js';

export const taskController = {
  // GET /api/tasks
  getTasks: (req, res) => {
    try {
      const tasks = taskService.getTasks(req.query);
      res.status(200).json({
        data: tasks,
        tasks: tasks,
        count: tasks.length,
        success: true
      });
    } catch (error) {
      console.error('Error in getTasks controller:', error);
      res.status(error.status || 500).json({
        error: {
          code: error.code || 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Internal server error'
        },
        success: false
      });
    }
  },

  // GET /api/tasks/:id
  getTaskById: (req, res) => {
    try {
      const task = taskService.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: `Task ${req.params.id} not found`
          },
          success: false
        });
      }

      res.status(200).json({
        data: task,
        task: task,
        success: true
      });
    } catch (error) {
      console.error('Error in getTaskById controller:', error);
      res.status(error.status || 500).json({
        error: {
          code: error.code || 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Internal server error'
        },
        success: false
      });
    }
  },

  // POST /api/tasks
  createTask: (req, res) => {
    try {
      const created = taskService.createTask(req.body || {});
      res.status(201).json({
        data: created,
        task: created,
        success: true
      });
    } catch (error) {
      console.error('Error in createTask controller:', error);
      res.status(error.status || 400).json({
        error: {
          code: error.code || 'VALIDATION_ERROR',
          message: error.message || 'Invalid task input'
        },
        success: false
      });
    }
  },

  // PATCH /api/tasks/:id/status
  updateTaskStatus: (req, res) => {
    try {
      const updated = taskService.updateTaskStatus(req.params.id, req.body || {});
      res.status(200).json({
        data: updated,
        task: updated,
        success: true
      });
    } catch (error) {
      console.error('Error in updateTaskStatus controller:', error);
      res.status(error.status || 400).json({
        error: {
          code: error.code || 'VALIDATION_ERROR',
          message: error.message || 'Failed to update status'
        },
        success: false
      });
    }
  },

  // PUT /api/tasks/:id
  updateTask: (req, res) => {
    try {
      const updated = taskService.updateTask(req.params.id, req.body || {});
      res.status(200).json({
        data: updated,
        task: updated,
        success: true
      });
    } catch (error) {
      console.error('Error in updateTask controller:', error);
      res.status(error.status || 400).json({
        error: {
          code: error.code || 'VALIDATION_ERROR',
          message: error.message || 'Failed to update task'
        },
        success: false
      });
    }
  },

  // DELETE /api/tasks/:id
  deleteTask: (req, res) => {
    try {
      const result = taskService.deleteTask(req.params.id);
      res.status(200).json({
        data: result,
        deletedId: result.id,
        success: true
      });
    } catch (error) {
      console.error('Error in deleteTask controller:', error);
      res.status(error.status || 404).json({
        error: {
          code: error.code || 'NOT_FOUND',
          message: error.message || 'Failed to delete task'
        },
        success: false
      });
    }
  },

  // GET /api/stats
  getStats: (req, res) => {
    try {
      const stats = taskService.getStats();
      res.status(200).json({
        data: stats,
        stats: stats,
        success: true
      });
    } catch (error) {
      console.error('Error in getStats controller:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Internal server error while computing stats'
        },
        success: false
      });
    }
  },

  // POST /api/seed
  resetDemoData: (req, res) => {
    try {
      const result = taskService.resetDemoData();
      res.status(200).json({
        data: result,
        success: true
      });
    } catch (error) {
      console.error('Error in resetDemoData controller:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to reset database'
        },
        success: false
      });
    }
  }
};
