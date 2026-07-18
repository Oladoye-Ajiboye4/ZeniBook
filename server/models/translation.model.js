const mongoose = require('mongoose');

const translationSchema = new mongoose.Schema({
    languageCode: { type: String, required: true, unique: true }, // "en" | "yo" | "pcm"
    translations: { type: Map, of: String, default: {} },
    updatedAt: { type: Date, default: Date.now }
});

const Translation = mongoose.model('Translation', translationSchema);

module.exports = Translation;
