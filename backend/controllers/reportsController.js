const reportsModel = require('../models/reportsModel');
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');

exports.getAllReports = async (req, res) => {
  try {
    const reports = await reportsModel.getAll();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getReportById = async (req, res) => {
  try {
    const report = await reportsModel.getById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addReport = async (req, res) => {
  try {
    const newReport = await reportsModel.add(req.body);
    res.status(201).json(newReport);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const updated = await reportsModel.update(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    await reportsModel.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.runReport = async (req, res) => {
  try {
    const result = await reportsModel.run(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportReport = async (req, res) => {
  try {
    const result = await exports.runReportRaw(req.params.id);
    const parser = new Parser();
    const csv = parser.parse(result);
    res.header('Content-Type', 'text/csv');
    res.attachment('report.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportReportPdf = async (req, res) => {
  try {
    const result = await exports.runReportRaw(req.params.id);
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    doc.pipe(res);
    doc.fontSize(18).text('Custom Report', { align: 'center' });
    doc.moveDown();
    Object.entries(result[0]).forEach(([key, value]) => {
      doc.fontSize(12).text(`${key}: ${value}`);
    });
    doc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Helper to get raw report data for export
exports.runReportRaw = async (id) => {
  const report = await reportsModel.getById(id);
  // Simulate data for export; replace with real logic as needed
  return [report];
}; 