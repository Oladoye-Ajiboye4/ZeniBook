const { GoogleGenAI } = require('@google/genai');
const axios = require('axios');
const FormData = require('form-data');

const transcribeWithGroq = async (buffer, filename, mimetype, modelName, apiKey) => {
    const formData = new FormData();
    formData.append('file', buffer, { filename, contentType: mimetype });
    formData.append('model', modelName);
    
    // Provide a context prompt to help Whisper correctly identify Yoruba, Pidgin, and English words
    formData.append('prompt', "This audio contains Nigerian transactions in a mix of English, Yoruba, and Nigerian Pidgin. Words like: owó, naira, ra, ta, lẹ́, jẹ́, I buy am, dem pay me, sold, bought, expense.");
    formData.append('temperature', '0'); // Deterministic transcription

    const response = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', formData, {
        headers: {
            ...formData.getHeaders(),
            'Authorization': `Bearer ${apiKey}`
        }
    });
    
    return response.data.text;
};

const transcribeWithGemini = async (buffer, mimetype, modelName, apiKey) => {
    const ai = new GoogleGenAI({ apiKey });
    
    const audioPart = {
        inlineData: {
            data: buffer.toString('base64'),
            mimeType: mimetype || 'audio/webm',
        }
    };

    const response = await ai.models.generateContent({
        model: modelName,
        contents: [
            audioPart,
            { text: "You are an expert Nigerian linguist. Transcribe the following audio precisely. It contains a mix of English, Yoruba, and Nigerian Pidgin transaction notes. Do not translate it. Respond ONLY with the transcription text. Do not include any commentary, formatting, or markdown." }
        ],
        config: {
            temperature: 0.1
        }
    });

    if (!response.text) {
         throw new Error('Gemini returned no text.');
    }
    return response.text;
};

const transcribeAudio = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No audio file provided' });
        }

        const groqApiKey = process.env.GROQ_API_KEY;
        const geminiApiKey = process.env.GEMMA_API_KEY; 

        // Groq Models
        const groqModels = [
            process.env.GROQ_AUDIO_MODEL_1 || 'whisper-large-v3',
            process.env.GROQ_AUDIO_MODEL_2 || 'distil-whisper-large-v3-en',
            process.env.GROQ_AUDIO_MODEL_3 || 'whisper-large-v3-turbo'
        ];

        // Fallback Gemini Model
        const geminiFallbackModel = process.env.FALLBACK_GEMINI_AUDIO_MODEL;

        const buffer = req.file.buffer;
        const mimetype = req.file.mimetype || 'audio/webm';
        const filename = req.file.originalname || 'recording.webm';

        let transcript = null;
        let lastError = null;

        // Try Groq models sequentially
        if (groqApiKey) {
            for (const model of groqModels) {
                if (!model) continue;
                try {
                    console.log(`Attempting transcription with Groq model: ${model}`);
                    transcript = await transcribeWithGroq(buffer, filename, mimetype, model, groqApiKey);
                    if (transcript) {
                        break; // Success! Exit loop.
                    }
                } catch (error) {
                    console.error(`Groq model ${model} failed:`, error?.response?.data || error.message);
                    lastError = error;
                    // Continue to next model
                }
            }
        }

        // Fallback to Gemini if Groq failed or wasn't configured
        if (!transcript && geminiApiKey) {
            try {
                console.log(`Groq failed or unavailable. Falling back to Gemini model: ${geminiFallbackModel}`);
                transcript = await transcribeWithGemini(buffer, mimetype, geminiFallbackModel, geminiApiKey);
            } catch (error) {
                console.error(`Gemini fallback model ${geminiFallbackModel} failed:`, error.message);
                lastError = error;
            }
        }

        if (!transcript) {
            return res.status(500).json({ 
                message: 'All transcription services failed.', 
                error: lastError?.message || 'Unknown error' 
            });
        }

        return res.status(200).json({
            message: 'Audio transcribed successfully',
            transcript: transcript.trim()
        });

    } catch (error) {
        console.error('Audio transcription fatal error:', error);
        return res.status(500).json({ message: 'Failed to process audio. Try again later.' });
    }
};

module.exports = transcribeAudio;
