const mongoose = require('mongoose');

const ledgerEntrySchema = new mongoose.Schema({
    userEmail: { type: String, required: true, index: true },
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessProfile' },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'TableSession' },
    username: { type: String },
    rawEntry: { type: String, required: true },
    source: { type: String, enum: ['text', 'voice', 'photo'], default: 'text' },
    detectedLanguage: { type: String, default: 'unknown' },
    status: { type: String, enum: ['ready', 'needs_follow_up'], default: 'ready' },
    needsFollowUp: { type: Boolean, default: false },
    followUpQuestions: { type: [String], default: [] },
    missingFields: { type: [String], default: [] },
    confidence: { type: Number, default: 0 },
    normalizedInput: { type: String, default: null },
    drafts: [{
        type: {
            type: String,
            enum: ['sale', 'expense', null],
            default: null,
        },
        itemName: { type: String, default: null },
        quantity: { type: Number, default: null },
        unit: { type: String, default: null },
        unitPrice: { type: Number, default: null },
        totalAmount: { type: Number, default: null },
        counterpartyName: { type: String, default: null },
        entryDate: { type: String, default: null },
        confidenceNote: { type: String, default: null },
    }],
}, {
    timestamps: true,
});

const LedgerEntry = mongoose.model('LedgerEntry', ledgerEntrySchema);

module.exports = LedgerEntry;