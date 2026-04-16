const express = require('express');
const router = express.Router();
const { container } = require('../services/cosmos');
const { containerClient } = require('../services/blob');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// Get own tasks
router.get('/', async (req, res) => {
  try {
    const userId = req.user.oid;
    const { resources } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.userId = @uid',
        parameters: [{ name: '@uid', value: userId }]
      })
      .fetchAll();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create task
router.post('/', async (req, res) => {
  try {
    const task = {
      ...req.body,
      userId: req.user.oid,
      createdAt: new Date().toISOString()
    };
    const { resource } = await container.items.create(task);
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const { resource } = await container.item(req.params.id, req.user.oid)
      .replace({ ...req.body, id: req.params.id, userId: req.user.oid });
    res.json(resource);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    await container.item(req.params.id, req.user.oid).delete();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload attachment
router.post('/:id/attach', async (req, res) => {
  try {
    const blobName = `${req.user.oid}/${req.params.id}/${req.body.filename}`;
    const blockBlob = containerClient.getBlockBlobClient(blobName);
    const uploadUrl = await blockBlob.generateSasUrl({
      expiresOn: new Date(Date.now() + 3600000),
      permissions: 'w'
    });
    res.json({ uploadUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
