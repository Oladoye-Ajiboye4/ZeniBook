const jwt = require('jsonwebtoken');
const TableSession = require('../models/table.session.model');

const getTableSessions = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Token is missing' });
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;
        const { businessId } = req.query;

        if (!businessId) {
            return res.status(400).json({ message: 'businessId is required' });
        }

        const tables = await TableSession.find({ userEmail: email, businessId }).sort({ createdAt: -1 });
        return res.status(200).json({ tables });
    } catch (error) {
        console.error('getTableSessions error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const createTableSession = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Token is missing' });
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;
        const { businessId, name } = req.body;

        if (!businessId || !name) {
            return res.status(400).json({ message: 'businessId and name are required' });
        }

        const newTable = await TableSession.create({
            userEmail: email,
            businessId,
            name,
            isDefault: false
        });

        return res.status(201).json({ table: newTable });
    } catch (error) {
        console.error('createTableSession error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const updateTableSession = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Token is missing' });
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;
        const { tableId } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Name is required' });
        }

        const table = await TableSession.findOneAndUpdate(
            { _id: tableId, userEmail: email },
            { $set: { name } },
            { new: true }
        );

        if (!table) return res.status(404).json({ message: 'Table not found' });

        return res.status(200).json({ table });
    } catch (error) {
        console.error('updateTableSession error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = {
    getTableSessions,
    createTableSession,
    updateTableSession
};
