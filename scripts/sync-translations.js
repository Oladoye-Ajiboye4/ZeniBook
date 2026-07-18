require('dotenv').config({ path: '../server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

// Load Translation model
const translationSchema = new mongoose.Schema({
    languageCode: { type: String, required: true, unique: true },
    translations: { type: Map, of: String, default: {} },
    updatedAt: { type: Date, default: Date.now }
});

const Translation = mongoose.models.Translation || mongoose.model('Translation', translationSchema);

const enFilePath = path.join(__dirname, '../client/src/i18n/en.json');
const TARGET_LANGUAGES = [
    { code: 'yo', name: 'Yoruba' },
    { code: 'pcm', name: 'Nigerian Pidgin' }
];

const syncTranslations = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        if (!fs.existsSync(enFilePath)) {
            console.error(`English dictionary not found at ${enFilePath}`);
            process.exit(1);
        }

        const enData = JSON.parse(fs.readFileSync(enFilePath, 'utf8'));
        const allKeys = Object.keys(enData);

        if (allKeys.length === 0) {
            console.log('No keys found in en.json');
            process.exit(0);
        }

        const apiKey = process.env.GEMMA_API_KEY;
        if (!apiKey) {
            console.error('GEMMA_API_KEY is missing in .env');
            process.exit(1);
        }

        const ai = new GoogleGenAI({ apiKey });
        const modelName = 'gemma-4-26b-a4b-it';

        for (const targetLang of TARGET_LANGUAGES) {
            console.log(`\nProcessing language: ${targetLang.name} (${targetLang.code})`);

            let doc = await Translation.findOne({ languageCode: targetLang.code });
            if (!doc) {
                doc = new Translation({ languageCode: targetLang.code, translations: {} });
            }

            const existingTranslations = doc.translations ? Object.fromEntries(doc.translations) : {};
            
            const keysToTranslate = {};
            let skippedCount = 0;

            for (const key of allKeys) {
                if (existingTranslations[key]) {
                    skippedCount++;
                } else {
                    keysToTranslate[key] = enData[key];
                }
            }

            const newKeyCount = Object.keys(keysToTranslate).length;
            console.log(`Skipped: ${skippedCount} keys (already translated).`);
            console.log(`To translate: ${newKeyCount} keys.`);

            if (newKeyCount > 0) {
                console.log(`Calling Gemma model (${modelName}) to translate ${newKeyCount} strings...`);

                const prompt = `You are translating user interface text for ZeniBook, an app used by small traders in Ogbomoso, Nigeria. Translate the following English UI strings into ${targetLang.name}.

Rules:
- Return ONLY a JSON object mapping each key to its translation, nothing else.
- Preserve any placeholder tokens exactly as written, e.g. {count}, {amount} — do not translate or alter text inside curly braces.
- Keep translations short and natural for UI buttons/labels — not literal word-for-word translations of longer phrases.
- If a string is a proper noun or brand term (e.g. "ZeniBook", "Gemma 4"), leave it unchanged.

Input:
${JSON.stringify(keysToTranslate, null, 2)}`;

                const response = await ai.models.generateContent({
                    model: modelName,
                    contents: prompt,
                    config: {
                        temperature: 0.1,
                        responseMimeType: 'application/json'
                    }
                });

                const rawText = response.text || '';
                const cleanText = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();

                let translatedObj;
                try {
                    translatedObj = JSON.parse(cleanText);
                } catch (e) {
                    console.error(`Failed to parse response for ${targetLang.code}:`, cleanText);
                    continue;
                }

                // Merge translations
                for (const [key, value] of Object.entries(translatedObj)) {
                    if (keysToTranslate[key]) {
                        doc.translations.set(key, value);
                    }
                }

                doc.updatedAt = new Date();
                await doc.save();
                console.log(`Successfully saved ${Object.keys(translatedObj).length} new translations for ${targetLang.code}.`);
            }
        }

        console.log('\nAll done!');
        process.exit(0);
    } catch (err) {
        console.error('Error during translation sync:', err);
        process.exit(1);
    }
};

syncTranslations();
