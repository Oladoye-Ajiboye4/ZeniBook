const Translation = require('../models/translation.model');
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

const getLanguageDictionary = async (req, res) => {
    try {
        const { langCode } = req.params;
        
        // Find translations for the requested language
        const translationDoc = await Translation.findOne({ languageCode: langCode });
        
        // If not found, return empty object (frontend handles fallback to en.json)
        const dictionary = translationDoc ? Object.fromEntries(translationDoc.translations) : {};
        
        // Add caching headers
        res.setHeader('Cache-Control', 'public, max-age=3600');
        
        return res.status(200).json({ status: true, dictionary });
    } catch (err) {
        console.error('Error fetching translations:', err);
        return res.status(500).json({ status: false, message: 'Internal server error' });
    }
};

const updatePreferredLanguage = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ status: false, message: 'Authorization header is missing' });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ status: false, message: 'Token is missing' });
        }

        const { preferredLanguage } = req.body;
        
        if (!preferredLanguage || !['en', 'yo', 'pcm'].includes(preferredLanguage)) {
            return res.status(400).json({ status: false, message: 'Invalid preferred language' });
        }

        jwt.verify(token, process.env.JWT_SECRET, async (err, result) => {
            if (err) {
                return res.status(401).json({ status: false, message: 'Token is expired or invalid' });
            }

            const email = result.email;
            const updatedUser = await User.findOneAndUpdate(
                { email },
                { $set: { preferredLanguage } },
                { new: true }
            );

            if (!updatedUser) {
                return res.status(404).json({ status: false, message: 'User not found' });
            }

            return res.status(200).json({ status: true, message: 'Preferred language updated', preferredLanguage: updatedUser.preferredLanguage });
        });
    } catch (err) {
        console.error('Error updating preferred language:', err);
        return res.status(500).json({ status: false, message: 'Internal server error' });
    }
};

module.exports = {
    getLanguageDictionary,
    updatePreferredLanguage
};
