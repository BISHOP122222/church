const pastoralModel = require('../models/pastoralModel');

// PRAYER REQUESTS
exports.getAllPrayerRequests = async (req, res) => {
  try {
    const requests = await pastoralModel.getAllPrayerRequests();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getPrayerRequestById = async (req, res) => {
  try {
    const request = await pastoralModel.getPrayerRequestById(req.params.id);
    if (!request) return res.status(404).json({ error: 'Not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.addPrayerRequest = async (req, res) => {
  try {
    const newRequest = await pastoralModel.addPrayerRequest(req.body);
    res.status(201).json(newRequest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updatePrayerRequest = async (req, res) => {
  try {
    const updated = await pastoralModel.updatePrayerRequest(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deletePrayerRequest = async (req, res) => {
  try {
    await pastoralModel.deletePrayerRequest(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// SMALL GROUPS
exports.getAllGroups = async (req, res) => {
  try {
    const groups = await pastoralModel.getAllGroups();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getGroupById = async (req, res) => {
  try {
    const group = await pastoralModel.getGroupById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Not found' });
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.addGroup = async (req, res) => {
  try {
    const newGroup = await pastoralModel.addGroup(req.body);
    res.status(201).json(newGroup);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updateGroup = async (req, res) => {
  try {
    const updated = await pastoralModel.updateGroup(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deleteGroup = async (req, res) => {
  try {
    await pastoralModel.deleteGroup(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// SERMONS
exports.getAllSermons = async (req, res) => {
  try {
    const sermons = await pastoralModel.getAllSermons();
    res.json(sermons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getSermonById = async (req, res) => {
  try {
    const sermon = await pastoralModel.getSermonById(req.params.id);
    if (!sermon) return res.status(404).json({ error: 'Not found' });
    res.json(sermon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.addSermon = async (req, res) => {
  try {
    const newSermon = await pastoralModel.addSermon(req.body);
    res.status(201).json(newSermon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updateSermon = async (req, res) => {
  try {
    const updated = await pastoralModel.updateSermon(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deleteSermon = async (req, res) => {
  try {
    await pastoralModel.deleteSermon(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 