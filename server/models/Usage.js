const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tool: { type: String, enum: ['resume-builder', 'content-generator', 'code-assistant'], required: true },
    tokensUsed: { type: Number, default: 0 },
    responseTime: Number, // ms
    status: { type: String, enum: ['success', 'error'], default: 'success' },
    errorMessage: String,
    metadata: mongoose.Schema.Types.Mixed, // non-sensitive context only (no user prompts are stored)
  },
  { timestamps: true }
);
usageSchema.index({ user: 1, createdAt: -1 });
usageSchema.index({ tool: 1, createdAt: -1 });

module.exports = mongoose.model('Usage', usageSchema);
