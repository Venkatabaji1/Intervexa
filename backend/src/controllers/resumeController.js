import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import multer from 'multer';
import { createRequire } from 'module';
import config from '../config/env.js';
import { isDBConnected } from '../config/db.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import * as aiService from '../services/aiService.js';
import { indexResumeChunks } from '../services/ragService.js';
import { serializeDoc, serializeDocs } from '../utils/serialize.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

// Ensure upload directory exists
fs.mkdirSync(config.uploadFolder, { recursive: true });

export const uploadResumeMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSize },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.pdf' && file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are supported.'));
    }
    return cb(null, true);
  },
}).single('resume');

export async function analyzeResume(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  if (!req.file) {
    return res.status(400).json({ status: 'error', message: "Please attach a PDF file with field name 'resume'." });
  }

  // Validate PDF magic header %PDF-
  const header = req.file.buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    return res.status(400).json({ status: 'error', message: 'Corrupted or invalid PDF header.' });
  }

  const targetRole = String(req.body?.target_role || 'Full-Stack Developer').trim();
  const jobDescription = String(req.body?.job_description || '').trim().slice(0, 5000);

  try {
    const parsedPdf = await pdfParse(req.file.buffer);
    const extractedText = String(parsedPdf?.text || '').trim();

    if (extractedText.length < 30) {
      return res.status(400).json({
        status: 'error',
        message: 'Could not extract sufficient text from this PDF. Please upload a text-based PDF resume.',
      });
    }

    // Index resume chunks into MongoDB `knowledge_chunks` for personalized RAG
    await indexResumeChunks(req.currentUser.id, req.file.originalname, extractedText);

    // Run RAG-augmented resume analysis (with optional JD matching)
    const analysis = await aiService.analyzeResumeContent(
      extractedText,
      targetRole,
      req.currentUser.id,
      jobDescription
    );

    const record = await ResumeAnalysis.create({
      user_id: req.currentUser.id,
      filename: req.file.originalname,
      target_role: targetRole,
      job_description: jobDescription,
      extracted_skills: analysis.extracted_skills || {},
      analysis,
      raw_text_preview: extractedText.slice(0, 500),
    });

    const serialized = serializeDoc(record);
    return res.status(201).json({
      status: 'success',
      message: 'Resume analyzed and indexed for RAG coaching successfully.',
      data: serialized,
    });
  } catch (err) {
    return res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
}

export async function getResumes(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  try {
    const records = await ResumeAnalysis.find({ user_id: req.currentUser.id })
      .sort({ created_at: -1 })
      .lean();
    const serializedList = serializeDocs(records);
    return res.status(200).json({
      status: 'success',
      data: {
        analyses: serializedList,
        resumes: serializedList,
        total: serializedList.length,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getLatestResume(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  try {
    const record = await ResumeAnalysis.findOne({ user_id: req.currentUser.id })
      .sort({ created_at: -1 })
      .lean();
    if (!record) {
      return res.status(200).json({ status: 'success', data: null });
    }
    return res.status(200).json({
      status: 'success',
      data: serializeDoc(record),
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getResumeById(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid resume ID.' });
  }

  try {
    const record = await ResumeAnalysis.findOne({ _id: id, user_id: req.currentUser.id }).lean();
    if (!record) {
      return res.status(404).json({ status: 'error', message: 'Resume analysis not found.' });
    }
    return res.status(200).json({
      status: 'success',
      data: { resume: serializeDoc(record) },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
