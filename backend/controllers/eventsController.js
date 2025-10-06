const eventModel = require('../models/eventModel');

exports.getAllEvents = async (req, res) => {
  try {
    const events = await eventModel.getAll();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const id = req.params.id;
    const events = await eventModel.getAll();
    const event = events.find(e => e.id == id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addEvent = async (req, res) => {
  try {
    const { title, date, time, type, attendees, volunteers, room, status } = req.body;
    const newEvent = await eventModel.add({ title, date, time, type, attendees, volunteers, room, status });
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, date, time, type, attendees, volunteers, room, status } = req.body;
    const updated = await eventModel.update(id, { title, date, time, type, attendees, volunteers, room, status });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const id = req.params.id;
    await eventModel.delete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ROOMS
exports.addRoom = async (req, res) => {
  try {
    const room = await eventModel.addRoom(req.body);
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRooms = async (req, res) => {
  try {
    const rooms = await eventModel.getRooms();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await eventModel.updateRoom(id, req.body);
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await eventModel.deleteRoom(id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.bookRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await eventModel.bookRoom(id, req.body);
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 