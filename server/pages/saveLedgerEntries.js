const jwt = require('jsonwebtoken');
const LedgerEntry = require('../models/ledger.entry.model');
const fs = require('fs');
const path = require('path');

const rlhfFilePath = path.join(__dirname, '..', 'gemmaTrainingData_RLHF.jsonl');

const getDifferences = (original, updated) => {
    const diffs = {};
    const keysToCheck = ['type', 'itemName', 'quantity', 'unit', 'unitPrice', 'totalAmount', 'counterpartyName', 'entryDate'];
    
    let hasDiff = false;
    for (const key of keysToCheck) {
        // Handle null/undefined/empty string comparisons gracefully
        const origVal = original[key] ?? null;
        const upVal = updated[key] ?? null;
        
        if (String(origVal) !== String(upVal)) {
            diffs[key] = { original: origVal, corrected: upVal };
            hasDiff = true;
        }
    }
    
    return hasDiff ? diffs : null;
};

const saveLedgerEntries = async (req, res) => {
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
        const { rows } = req.body;

        if (!Array.isArray(rows) || rows.length === 0) {
            return res.status(400).json({ message: 'No rows to save' });
        }

        const savedEntries = [];
        let rlhfEntriesCount = 0;

        for (const row of rows) {
            let entryDoc;

            if (row._id) {
                // Update existing
                entryDoc = await LedgerEntry.findOne({ _id: row._id, userEmail: decoded.email });
                
                if (entryDoc) {
                    // Check for RLHF if it was an AI prediction originally
                    if (row.originalDraft) {
                        const diffs = getDifferences(row.originalDraft, row);
                        if (diffs) {
                            // User corrected the AI. Log it for RLHF.
                            const rlhfData = {
                                timestamp: new Date().toISOString(),
                                rawEntry: row.rawEntry,
                                originalLanguage: row.detectedLanguage,
                                aiPrediction: row.originalDraft,
                                userCorrection: {
                                    type: row.type,
                                    itemName: row.itemName,
                                    quantity: row.quantity,
                                    unit: row.unit,
                                    unitPrice: row.unitPrice,
                                    totalAmount: row.totalAmount,
                                    counterpartyName: row.counterpartyName,
                                    entryDate: row.entryDate,
                                },
                                differences: diffs
                            };
                            
                            // Append to JSONL file
                            fs.appendFileSync(rlhfFilePath, JSON.stringify(rlhfData) + '\n');
                            rlhfEntriesCount++;
                        }
                    }

                    // Update the doc
                    await LedgerEntry.updateOne(
                        { _id: row._id, userEmail: decoded.email },
                        {
                            $set: {
                                "draft.type": row.type,
                                "draft.itemName": row.itemName,
                                "draft.quantity": row.quantity,
                                "draft.unit": row.unit,
                                "draft.unitPrice": row.unitPrice,
                                "draft.totalAmount": row.totalAmount,
                                "draft.counterpartyName": row.counterpartyName,
                                "draft.entryDate": row.entryDate,
                                "draft.confidenceNote": row.confidenceNote,
                                status: 'ready'
                            }
                        }
                    );
                    
                    savedEntries.push({ clientSideId: row.id, _id: entryDoc._id });
                }
            } else {
                // It's a manually added row
                entryDoc = await LedgerEntry.create({
                    userEmail: decoded.email,
                    username: decoded.username,
                    rawEntry: row.rawEntry || 'Manually added entry',
                    source: 'manual',
                    detectedLanguage: 'unknown',
                    status: 'ready',
                    needsFollowUp: false,
                    followUpQuestions: [],
                    missingFields: [],
                    confidence: 100,
                    normalizedInput: row.rawEntry,
                    draft: {
                        type: row.type,
                        itemName: row.itemName,
                        quantity: row.quantity,
                        unit: row.unit,
                        unitPrice: row.unitPrice,
                        totalAmount: row.totalAmount,
                        counterpartyName: row.counterpartyName,
                        entryDate: row.entryDate,
                        confidenceNote: row.confidenceNote,
                    },
                });
                
                savedEntries.push({ clientSideId: row.id, _id: entryDoc._id });
            }
        }

        return res.status(200).json({
            message: 'Entries saved successfully',
            savedEntries,
            rlhfFeedbackLogged: rlhfEntriesCount
        });
    } catch (error) {
        console.error('Save entries failed:', error);

        if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token is expired or invalid' });
        }

        return res.status(500).json({ message: 'Server error. Try again later' });
    }
};

module.exports = saveLedgerEntries;
