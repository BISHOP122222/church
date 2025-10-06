const memberModel = require('../models/memberModel');

exports.getAllMembers = async (req, res) => {
  try {
    const members = await memberModel.getAll();
    res.json(members);
  } catch (err) {
    console.error('getAllMembers error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getMembersByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const members = await memberModel.getByCategory(category);
    res.json(members);
  } catch (err) {
    console.error('getMembersByCategory error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addVisitor = async (req, res) => {
  try {
    const { name, email, phone, visit_date, notes, date_of_birth, gender } = req.body;
    const visitor = await memberModel.addVisitor({ name, email, phone, visit_date, notes, date_of_birth, gender });
    res.status(201).json(visitor);
  } catch (err) {
    console.error('addVisitor error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { name, email, phone, joinDate, status, home, date_of_birth, gender, family, groups } = req.body;
    const member = await memberModel.add({ name, email, phone, joinDate, status, home, date_of_birth, gender, family, groups });
    res.status(201).json(member);
  } catch (err) {
    console.error('addMember error:', err.stack || err);
    if (err.message && err.message.includes('A user with this email already exists')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await memberModel.update(id, req.body);
    res.json(updated);
  } catch (err) {
    console.error('updateMember error:', err.stack || err);
    if (err.message && err.message.includes('A user with this email already exists')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    await memberModel.delete(id);
    res.status(204).end();
  } catch (err) {
    console.error('deleteMember error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.convertVisitorToMember = async (req, res) => {
  try {
    const { id } = req.params;
    const converted = await memberModel.convertVisitorToMember(id);
    res.json(converted);
  } catch (err) {
    console.error('convertVisitorToMember error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllVisitors = async (req, res) => {
  try {
    const visitors = await memberModel.getAllVisitors();
    res.json(visitors);
  } catch (err) {
    console.error('getAllVisitors error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteVisitor = async (req, res) => {
  try {
    const { id } = req.params;
    await memberModel.deleteVisitor(id);
    res.status(204).end();
  } catch (err) {
    console.error('deleteVisitor error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.convertVisitorToMemberFromVisitors = async (req, res) => {
  try {
    const { id } = req.params;
    const member = await memberModel.convertVisitorToMemberFromVisitors(id);
    res.status(201).json(member);
  } catch (err) {
    console.error('convertVisitorToMemberFromVisitors error:', err.stack || err);
    if (err.message && err.message.includes('A user with this email already exists')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
}; 