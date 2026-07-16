const jwt = require('jsonwebtoken');
const LedgerEntry = require('../models/ledger.entry.model');
const { analyzeLedgerEntry } = require('../services/gemmaLedgerService');

const processEntry = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ message: 'Authorization header is missing' });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'Token is missing' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { entry, source = 'text', preferredLanguage = 'auto', qaHistory = [], currentDrafts = [], businessId, tableId } = req.body;

        if (typeof entry !== 'string' || !entry.trim()) {
            return res.status(400).json({ message: 'Entry text is required' });
        }

        if (!['text', 'voice', 'photo'].includes(source)) {
            return res.status(400).json({ message: 'Invalid input source' });
        }

        const analysis = await analyzeLedgerEntry({ 
            entry, 
            source, 
            preferredLanguage, 
            context: { qaHistory, currentDrafts } 
        });

        const ledgerRecord = await LedgerEntry.create({
            userEmail: decoded.email,
            businessId,
            tableId,
            username: decoded.username,
            rawEntry: entry.trim(),
            source,
            detectedLanguage: analysis.detectedLanguage,
            status: analysis.status,
            needsFollowUp: analysis.needsFollowUp,
            followUpQuestions: analysis.followUpQuestions,
            missingFields: analysis.missingFields,
            confidence: analysis.confidence,
            normalizedInput: analysis.normalizedInput,
            drafts: analysis.drafts,
        });

        return res.status(200).json({
            message: 'Entry processed successfully',
            analysis,
            entry: ledgerRecord,
        });
    } catch (error) {
        console.error('Entry processing failed:', error);

        if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token is expired or invalid' });
        }

        return res.status(500).json({ message: 'Server error. Try again later' });
    }
};

module.exports = processEntry;