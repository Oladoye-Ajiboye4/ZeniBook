const jwt = require('jsonwebtoken');
const LedgerEntry = require('../models/ledger.entry.model');
const User = require('../models/user.model');
const { GoogleGenAI } = require('@google/genai');

const analyzeLedger = async (req, res) => {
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
        const { tableId, businessId } = req.body;

        if (!tableId) {
            return res.status(400).json({ message: 'tableId is required for analysis' });
        }

        const user = await User.findOne({ email: decoded.email });
        const langCode = user?.preferredLanguage || 'en';
        const languageMap = { 'en': 'English', 'yo': 'Yoruba', 'pcm': 'Nigerian Pidgin' };
        const preferredLanguageName = languageMap[langCode] || 'English';

        const entries = await LedgerEntry.find({ userEmail: decoded.email, tableId, status: 'ready' });

        if (!entries || entries.length === 0) {
            return res.status(400).json({ message: 'Not enough data in this table to perform analysis.' });
        }

        // Format data for Gemma
        const formattedData = [];
        entries.forEach(entry => {
            if (entry.drafts && entry.drafts.length > 0) {
                entry.drafts.forEach(draft => {
                    formattedData.push({
                        Date: draft.entryDate || entry.createdAt.toISOString().slice(0, 10),
                        Type: draft.type,
                        Item: draft.itemName,
                        Amount: draft.totalAmount,
                        Counterparty: draft.counterpartyName || 'Unknown'
                    });
                });
            }
        });

        const apiKey = process.env.GEMMA_API_KEY;
        const modelName = process.env.GEMMA_MODEL || process.env.GEMMA_MODEL_NAME || 'gemma-4-31b-it';
        
        if (!apiKey) {
            return res.status(500).json({ message: 'GEMMA_API_KEY is not configured.' });
        }

        const ai = new GoogleGenAI({ apiKey });

        const promptText = `
You are a highly professional Business Analyst and Financial Advisor for small-to-medium businesses.
You have been provided with the transaction ledger of a business.
Analyze the data carefully and accurately. 
Your response MUST be almost 100% accurate based on the data. Do NOT make up numbers or trends that are not in the data.

Your goal is to:
1. Provide a brief overview of their financial health based on the data.
2. Identify important insights that can drive business innovation and growth.
3. Provide specific, actionable guidance on how the business can grow, cut costs, or optimize based on the specific items they are buying or selling.

CRITICAL INSTRUCTION: You MUST formulate your "overview", "insights", and "growthSuggestions" entirely in ${preferredLanguageName}.

Output format MUST be a structured JSON object with the following schema:
{
    "overview": "A short 2-3 sentence summary of financial health",
    "insights": [
        "Insight 1 (e.g. You spend most on X)",
        "Insight 2"
    ],
    "growthSuggestions": [
        "Suggestion 1 (e.g. Try negotiating better rates for X)",
        "Suggestion 2"
    ]
}

Ensure the response is ONLY a valid JSON object. No markdown formatting or trailing text.

Here is the JSON data of the ledger:
${JSON.stringify(formattedData)}
`;

        const response = await ai.models.generateContent({
            model: modelName,
            contents: promptText,
            config: {
                temperature: 0.1, // Keep it very deterministic and accurate
                responseMimeType: 'application/json',
            }
        });

        const rawText = response.text || '';
        const cleanText = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        
        const analysisResult = JSON.parse(cleanText);

        return res.status(200).json({
            message: 'Analysis completed successfully',
            analysis: analysisResult
        });
    } catch (error) {
        console.error('Ledger analysis failed:', error);

        if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token is expired or invalid' });
        }

        return res.status(500).json({ message: 'Server error during analysis. Try again later' });
    }
};

module.exports = analyzeLedger;
