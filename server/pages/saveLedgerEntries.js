const jwt = require('jsonwebtoken');
const LedgerEntry = require('../models/ledger.entry.model');
const RlhfEntry = require('../models/rlhf.model');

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
        const { rows, deletedRowIds, businessId, tableId } = req.body;

        if (!businessId || !tableId) {
            return res.status(400).json({ message: 'businessId and tableId are required' });
        }

        if (!Array.isArray(rows) || rows.length === 0) {
            return res.status(400).json({ message: 'No rows to save' });
        }

        const savedEntries = [];
        let rlhfEntriesCount = 0;

            // Group rows by _id
            const rowsById = {};
            const manualRows = [];
            
            for (const row of rows) {
                if (row._id) {
                    if (!rowsById[row._id]) rowsById[row._id] = [];
                    rowsById[row._id].push(row);
                } else {
                    manualRows.push(row);
                }
            }

            for (const [id, groupedRows] of Object.entries(rowsById)) {
                let entryDoc = await LedgerEntry.findOne({ _id: id, userEmail: decoded.email });
                
                if (entryDoc) {
                    // Check for RLHF for the first row (simplification)
                    const firstRow = groupedRows[0];
                    if (firstRow.originalDraft) {
                        const diffs = getDifferences(firstRow.originalDraft, firstRow);
                        if (diffs) {
                            // User corrected the AI. Log it for RLHF.
                            const rlhfData = {
                                timestamp: new Date().toISOString(),
                                rawEntry: firstRow.rawEntry,
                                originalLanguage: firstRow.detectedLanguage,
                                aiPrediction: firstRow.originalDraft,
                                userCorrection: {
                                    type: firstRow.type,
                                    itemName: firstRow.itemName,
                                    quantity: firstRow.quantity,
                                    unit: firstRow.unit,
                                    unitPrice: firstRow.unitPrice,
                                    totalAmount: firstRow.totalAmount,
                                    counterpartyName: firstRow.counterpartyName,
                                    entryDate: firstRow.entryDate,
                                },
                                differences: diffs
                            };
                            // Save to MongoDB
                            await RlhfEntry.create({
                                userEmail: decoded.email,
                                rawEntry: rlhfData.rawEntry,
                                originalLanguage: rlhfData.originalLanguage,
                                aiPrediction: rlhfData.aiPrediction,
                                userCorrection: rlhfData.userCorrection,
                                differences: rlhfData.differences
                            });
                            rlhfEntriesCount++;
                        }
                    }

                    // Map all grouped rows to drafts
                    const finalDrafts = groupedRows.map(row => ({
                        type: row.type,
                        itemName: row.itemName,
                        quantity: row.quantity,
                        unit: row.unit,
                        unitPrice: row.unitPrice,
                        totalAmount: row.totalAmount,
                        counterpartyName: row.counterpartyName,
                        entryDate: row.entryDate,
                        confidenceNote: row.confidenceNote,
                    }));

                    // Update the doc
                    await LedgerEntry.updateOne(
                        { _id: id, userEmail: decoded.email },
                        {
                            $set: {
                                drafts: finalDrafts,
                                status: 'ready',
                                businessId,
                                tableId
                            }
                        }
                    );
                    
                    for (const row of groupedRows) {
                        savedEntries.push({ clientSideId: row.id, _id: entryDoc._id });
                    }
                }
            }

            for (const row of manualRows) {
                // It's a manually added row
                let entryDoc = await LedgerEntry.create({
                    userEmail: decoded.email,
                    businessId,
                    tableId,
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
                    drafts: [{
                        type: row.type,
                        itemName: row.itemName,
                        quantity: row.quantity,
                        unit: row.unit,
                        unitPrice: row.unitPrice,
                        totalAmount: row.totalAmount,
                        counterpartyName: row.counterpartyName,
                        entryDate: row.entryDate,
                        confidenceNote: row.confidenceNote,
                    }],
                });
                
                savedEntries.push({ clientSideId: row.id, _id: entryDoc._id });
            }

        let deletedCount = 0;
        if (Array.isArray(deletedRowIds) && deletedRowIds.length > 0) {
            const deleteResult = await LedgerEntry.deleteMany({
                _id: { $in: deletedRowIds },
                userEmail: decoded.email
            });
            deletedCount = deleteResult.deletedCount;
        }

        return res.status(200).json({
            message: 'Entries saved successfully',
            savedEntries,
            deletedCount,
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
