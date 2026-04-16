const express = require('express');
const router = express.Router();
const { container } = require('../services/cosmos');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth, requireAdmin);

// Get ALL tasks (admin only)
router.get('/tasks', async (req, res) => {
  try {
    const { resources } = await container.items
      .query('SELECT * FROM c')
      .fetchAll();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete any task (admin only)
router.delete('/tasks/:id', async (req, res) => {
  try {
    const { resource } = await container.item(req.params.id).read();
    await container.item(req.params.id, resource.userId).delete();
    res.json({ message: 'Deleted by admin' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;