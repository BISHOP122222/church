const systemSettingsModel = require('../models/systemSettingsModel');

exports.getSetting = async (req, res) => {
  try {
    const setting = await systemSettingsModel.get(req.params.key);
    res.json(setting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSetting = async (req, res) => {
  try {
    const updated = await systemSettingsModel.update(req.params.key, req.body.value);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 