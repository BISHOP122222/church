const communicationModel = require('../models/communicationModel');

exports.getAllMessages = async (req, res) => {
  try {
    const messages = await communicationModel.getAll();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMessageById = async (req, res) => {
  try {
    const id = req.params.id;
    const messages = await communicationModel.getAll();
    const message = messages.find(m => m.id == id);
    if (!message) return res.status(404).json({ error: 'Message not found' });
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addMessage = async (req, res) => {
  try {
    const { type, subject, recipients, sentDate, status, openRate, body } = req.body;
    const newMessage = await communicationModel.add({ type, subject, recipients, sentDate, status, openRate, body });
    res.status(201).json(newMessage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateMessage = async (req, res) => {
  try {
    const id = req.params.id;
    const { type, subject, recipients, sentDate, status, openRate, body } = req.body;
    const updated = await communicationModel.update(id, { type, subject, recipients, sentDate, status, openRate, body });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const id = req.params.id;
    await communicationModel.delete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 