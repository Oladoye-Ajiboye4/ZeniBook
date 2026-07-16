const jwt = require('jsonwebtoken');
const BusinessProfile = require('../models/business.profile.model');
const TableSession = require('../models/table.session.model');

const getBusinessProfiles = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Token is missing' });
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;

        const profiles = await BusinessProfile.find({ userEmail: email }).sort({ createdAt: 1 });
        return res.status(200).json({ profiles });
    } catch (error) {
        console.error('getBusinessProfiles error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const createBusinessProfile = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Token is missing' });
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;
        const { name, industry } = req.body;

        if (!name) return res.status(400).json({ message: 'Business name is required' });

        const existingCount = await BusinessProfile.countDocuments({ userEmail: email });

        const newProfile = await BusinessProfile.create({
            userEmail: email,
            name,
            industry: industry || 'General',
            isDefault: existingCount === 0 // If it's the first one, make it default implicitly
        });

        // Also create a default table for this new business
        await TableSession.create({
            userEmail: email,
            businessId: newProfile._id,
            name: 'Default Table',
            isDefault: true
        });

        return res.status(201).json({ profile: newProfile });
    } catch (error) {
        console.error('createBusinessProfile error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    getBusinessProfiles,
    createBusinessProfile
};
