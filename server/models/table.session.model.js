const mongoose = require('mongoose');

const tableSessionSchema = new mongoose.Schema({
    userEmail: { type: String, required: true, index: true },
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessProfile', required: true, index: true },
    name: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
}, {
    timestamps: true
});

const TableSession = mongoose.model('TableSession', tableSessionSchema);

module.exports = TableSession;
