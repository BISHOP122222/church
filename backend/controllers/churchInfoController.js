const churchInfoModel = require('../models/churchInfoModel');

exports.getChurchInfo = async (req, res) => {
  try {
    const info = await churchInfoModel.get();
    res.json(info);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateChurchInfo = async (req, res) => {
  try {
    const updated = await churchInfoModel.update(req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 