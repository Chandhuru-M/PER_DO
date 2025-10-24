const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Apply the authentication middleware to all routes in this file.
// This means a user MUST be logged in to access any of these routes.
router.use(authMiddleware);

// === CREATE A NEW TASK ===
// @route   POST /api/tasks/
// @desc    Create a new task for the logged-in user
router.post('/', async (req, res) => {
  const { title, description, due_date, priority } = req.body;
  const userId = req.user.id; // Get user ID from the auth middleware

  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  try {
    const queryText = `
      INSERT INTO tasks(user_id, title, description, due_date, priority)
      VALUES($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [userId, title, description, due_date, priority];
    const { rows } = await db.query(queryText, values);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while creating task.' });
  }
});

// === GET ALL TASKS FOR A USER ===
// @route   GET /api/tasks/
// @desc    Get all tasks for the logged-in user
router.get('/', async (req, res) => {
  const userId = req.user.id;

  try {
    const queryText = 'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC';
    const { rows } = await db.query(queryText, [userId]);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching tasks.' });
  }
});

// === UPDATE A TASK ===
// @route   PUT /api/tasks/:id
// @desc    Update a specific task
router.put('/:id', async (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;
  const { title, description, due_date, priority, is_completed } = req.body;

  try {
    // We check user_id to ensure a user cannot update another user's task
    const queryText = `
      UPDATE tasks
      SET title = $1, description = $2, due_date = $3, priority = $4, is_completed = $5
      WHERE id = $6 AND user_id = $7
      RETURNING *
    `;
    const values = [title, description, due_date, priority, is_completed, taskId, userId];
    const { rows } = await db.query(queryText, values);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Task not found or user not authorized.' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while updating task.' });
  }
});

// === DELETE A TASK ===
// @route   DELETE /api/tasks/:id
// @desc    Delete a specific task
router.delete('/:id', async (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;

  try {
    // We check user_id to ensure a user cannot delete another user's task
    const queryText = 'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *';
    const { rows } = await db.query(queryText, [taskId, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Task not found or user not authorized.' });
    }

    res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while deleting task.' });
  }
});

module.exports = router;