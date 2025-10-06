const livestreamModel = require('../models/livestreamModel');

exports.getAllStreams = async (req, res) => {
  try {
    const streams = await livestreamModel.getAll();
    res.json(streams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addStream = async (req, res) => {
  try {
    const { title, url } = req.body;
    const newStream = await livestreamModel.add({ title, url });
    res.status(201).json(newStream);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 