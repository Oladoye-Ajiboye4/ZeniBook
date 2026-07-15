const userModel = require('../models/user.model')
const LedgerEntry = require('../models/ledger.entry.model')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const getDashboard = (req, res) => {
    const authHeader = req.headers.authorization

    if (!authHeader) {
        return res.status(401).json({ status: false, message: "Authorization header is missing" })
    }

    const token = authHeader.split(" ")[1]

    if (!token) {
        return res.status(401).json({ status: false, message: "Token is missing" })
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, result) => {
        if (err) {
            console.log(err);
            return res.status(401).json({ status: false, message: "Token is expired or invalid" })
        }

        const email = result.email
        try {
            const user = await userModel.findOne({ email });
            if (!user) {
                return res.status(404).json({ status: false, message: "User not found" })
            }

            const entries = await LedgerEntry.find({ userEmail: email, status: 'ready' }).sort({ createdAt: -1 });

            let sales = 0;
            let expenses = 0;

            const mappedEntries = [];
            entries.forEach(entry => {
                if (entry.drafts && entry.drafts.length > 0) {
                    entry.drafts.forEach((draft, index) => {
                        const amount = Number(draft.totalAmount || 0);
                        if (draft.type === 'sale') sales += amount;
                        if (draft.type === 'expense') expenses += amount;
                        
                        mappedEntries.push({
                            id: `${entry._id.toString()}-${index}`,
                            type: draft.type || 'expense',
                            title: draft.itemName || 'Unknown Item',
                            amount: amount,
                            note: draft.confidenceNote || entry.rawEntry || '',
                            time: draft.entryDate || entry.createdAt.toISOString().slice(0, 10),
                            fullDraft: draft
                        });
                    });
                } else if (entry.draft) {
                    // Fallback for old schema
                    const amount = Number(entry.draft.totalAmount || 0);
                    if (entry.draft.type === 'sale') sales += amount;
                    if (entry.draft.type === 'expense') expenses += amount;
                    
                    mappedEntries.push({
                        id: entry._id.toString(),
                        type: entry.draft.type || 'expense',
                        title: entry.draft.itemName || 'Unknown Item',
                        amount: amount,
                        note: entry.draft.confidenceNote || entry.rawEntry || '',
                        time: entry.draft.entryDate || entry.createdAt.toISOString().slice(0, 10),
                        fullDraft: entry.draft
                    });
                }
            });

            const balance = sales - expenses;
            const weeklyTarget = 500000;
            const targetPercent = Math.min(100, Math.round((sales / weeklyTarget) * 100)) || 0;

            const stats = {
                balance,
                sales,
                expenses,
                weeklyTarget: targetPercent,
                mood: balance >= 0 ? 'Market is moving well' : 'Needs attention',
                moodNote: balance >= 0 ? 'This week balance looks healthy and sales are holding steady.' : 'Expenses are higher than sales this week.',
            };

            const takeaways = [];
            if (sales > 0) takeaways.push(`You have made ₦${sales.toLocaleString()} in sales.`);
            if (expenses > 0) takeaways.push(`You have spent ₦${expenses.toLocaleString()} on expenses.`);
            if (balance > 0) takeaways.push('You are currently running at a profit.');
            else if (balance < 0) takeaways.push('You are currently running at a loss.');
            
            if (takeaways.length === 0) takeaways.push('No transactions recorded yet.');

            const summaryData = {
                targetPercent,
                takeaways,
                note: 'Keep the ledger clear and the decisions easier.',
            };

            return res.status(200).json({ status: true, message: "Dashboard loaded", user, stats, summaryData, entries: mappedEntries })
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: false, message: "Internal server error" })
        }
    });
}

module.exports = getDashboard