const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const promptPath = path.join(__dirname, '..', 'gemmaTrainingData.txt');
const promptText = fs.readFileSync(promptPath, 'utf8');

const ledgerResponseSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        status: { type: 'string', enum: ['ready', 'needs_follow_up'] },
        detectedLanguage: { type: 'string', enum: ['english', 'yoruba', 'pidgin', 'mixed', 'unknown'] },
        confidence: { type: 'number' },
        needsFollowUp: { type: 'boolean' },
        followUpQuestions: { type: 'array', items: { type: 'string' } },
        missingFields: { type: 'array', items: { type: 'string' } },
        normalizedInput: { type: 'string' },
        drafts: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    type: { type: ['string', 'null'], enum: ['sale', 'expense', null] },
                    itemName: { type: ['string', 'null'] },
                    quantity: { type: ['number', 'null'] },
                    unit: { type: ['string', 'null'] },
                    unitPrice: { type: ['number', 'null'] },
                    totalAmount: { type: ['number', 'null'] },
                    counterpartyName: { type: ['string', 'null'] },
                    entryDate: { type: 'string' },
                    confidenceNote: { type: ['string', 'null'] },
                },
                required: ['type', 'itemName', 'quantity', 'unit', 'unitPrice', 'totalAmount', 'counterpartyName', 'entryDate', 'confidenceNote'],
            }
        },
    },
    required: ['status', 'detectedLanguage', 'confidence', 'needsFollowUp', 'followUpQuestions', 'missingFields', 'normalizedInput', 'drafts'],
};

const apiKey = process.env.GEMMA_API_KEY;
const modelName = process.env.GEMMA_MODEL || process.env.GEMMA_MODEL_NAME || 'gemma-4-31b-it';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const today = () => new Date().toISOString().slice(0, 10);

const normalizeWhitespace = (value) => value.trim().replace(/\s+/g, ' ');

const safeJsonParse = (value) => {
    const trimmed = value.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
    return JSON.parse(trimmed);
};

const fallbackAnalyze = (entry) => {
    const normalizedInput = normalizeWhitespace(entry);
    const lower = normalizedInput.toLowerCase();
    const isExpense = /(buy|bought|spent|pay|paid|transport|fare|fee|cost|expense|purchase|stock|receipt|deliver|delivery|ra|raa|mo ra|i buy|i bought|i spend|i paid)/i.test(lower);
    const isSale = /(sell|sold|receive|received|cash in|income|payment|credit|ta|mo ta|i sell|dem pay|dem paid)/i.test(lower) || !isExpense;
    const amountMatch = normalizedInput.match(/(?:₦|naira\s*)?(\d[\d,]*(?:\.\d+)?)/i);
    const amount = amountMatch ? Number(amountMatch[1].replace(/,/g, '')) : null;
    const quantityMatch = normalizedInput.match(/(\d+(?:\.\d+)?)\s*(bags?|bottles?|pieces?|packs?|buckets?|cartons?|cans?|sacks?|litres?|liters?|kg|g)/i);
    const quantity = quantityMatch ? Number(quantityMatch[1]) : null;
    const unitMatch = normalizedInput.match(/\d+(?:\.\d+)?\s*(bags?|bottles?|pieces?|packs?|buckets?|cartons?|cans?|sacks?|litres?|liters?|kg|g)/i);
    const unit = unitMatch ? unitMatch[1].replace(/s$/i, '').toLowerCase() : null;

    return {
        status: amount ? 'ready' : 'needs_follow_up',
        detectedLanguage: /(lẹ́|jẹ́|mo |owo|owó|ta |ra |si )/i.test(normalizedInput) ? 'yoruba' : /(dey|na|wahala|abeg|dem|naira)/i.test(normalizedInput) ? 'pidgin' : 'english',
        confidence: amount ? 72 : 48,
        needsFollowUp: !amount,
        followUpQuestions: amount ? [] : ['What is the total amount for this entry?', 'Is this a sale or an expense?'],
        missingFields: amount ? [] : ['totalAmount'],
        normalizedInput,
        drafts: [{
            type: isSale ? 'sale' : 'expense',
            itemName: normalizedInput || null,
            quantity,
            unit,
            unitPrice: quantity && amount ? Math.round(amount / quantity) : null,
            totalAmount: amount,
            counterpartyName: null,
            entryDate: today(),
            confidenceNote: amount ? 'Fallback parser used because the AI model was unavailable.' : 'Amount is missing. Please confirm the total.',
        }],
    };
};

const analyzeLedgerEntry = async ({ entry, source = 'text', preferredLanguage = 'auto', context = {} }) => {
    if (!ai) {
        return fallbackAnalyze(entry);
    }

    let retries = 0;
    const maxRetries = 1;

    while (retries <= maxRetries) {
        try {
            const response = await ai.models.generateContent({
                model: modelName,
                contents: `Current Date Context: ${today()} (Use this exact date for the transaction unless a different date is explicitly stated)\nPreferred response language: ${preferredLanguage}\nInput source: ${source}\n\nPREVIOUS CONTEXT:\n${context.qaHistory ? 'QA History: ' + JSON.stringify(context.qaHistory) + '\n' : ''}${context.currentDrafts ? 'Current Table Drafts: ' + JSON.stringify(context.currentDrafts) + '\n' : ''}\nUSER INPUT / TRANSACTION NOTE: ${entry}`,
                config: {
                    systemInstruction: promptText,
                    responseMimeType: 'application/json',
                    responseJsonSchema: ledgerResponseSchema,
                    temperature: 0.2,
                    topP: 0.9,
                    maxOutputTokens: 1200,
                },
            });

            if (!response.text) {
                if (retries >= maxRetries) return fallbackAnalyze(entry);
                retries++;
                continue;
            }

            const parsed = safeJsonParse(response.text);
            return {
                ...parsed,
                normalizedInput: parsed.normalizedInput || normalizeWhitespace(entry),
                drafts: (parsed.drafts || []).map(d => ({
                    ...d,
                    entryDate: d.entryDate || today(),
                })),
            };
        } catch (error) {
            console.error(`Gemma ledger analysis failed (attempt ${retries + 1}):`, error?.message || error);
            if (retries >= maxRetries) {
                return fallbackAnalyze(entry);
            }
            retries++;
            // wait 1.5 seconds before retrying to prevent hammering
            await new Promise(resolve => setTimeout(resolve, 1500));
        }
    }
};

module.exports = {
    analyzeLedgerEntry,
    modelName,
};