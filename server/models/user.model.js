const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    provider: { type: String, default: 'manual' },
    preferredLanguage: { type: String, default: 'en' },
    createdAt: { type: Date, default: Date.now }
})

const User = mongoose.model('User', userSchema)

module.exports = User