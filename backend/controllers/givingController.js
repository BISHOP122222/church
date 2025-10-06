const givingModel = require('../models/givingModel');

exports.getAllDonations = async (req, res) => {
  try {
    const donations = await givingModel.getAll();
    res.json(donations);
  } catch (err) {
    console.error('getAllDonations error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addDonation = async (req, res) => {
  try {
    const { donor, amount } = req.body;
    const newDonation = await givingModel.add({ donor, amount });
    res.status(201).json(newDonation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 