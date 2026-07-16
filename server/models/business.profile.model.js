const mongoose = require('mongoose');

const businessProfileSchema = new mongoose.Schema({
    userEmail: { type: String, required: true, index: true },
    name: { type: String, required: true },
    industry: { type: String, default: 'General' },
    isDefault: { type: Boolean, default: false }
}, {
    timestamps: true
});

const BusinessProfile = mongoose.model('BusinessProfile', businessProfileSchema);

module.exports = BusinessProfile;
