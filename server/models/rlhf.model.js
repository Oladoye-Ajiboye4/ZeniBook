const mongoose = require('mongoose');

const rlhfSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },
    rawEntry: { type: String, required: true },
    originalLanguage: { type: String },
    aiPrediction: { type: Object },
    userCorrection: { type: Object },
    differences: { type: Object }
}, {
    timestamps: true,
});

const RlhfEntry = mongoose.model('RlhfEntry', rlhfSchema);
module.exports = RlhfEntry;
