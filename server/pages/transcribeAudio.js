const { GoogleGenAI } = require('@google/genai');
const axios = require('axios');
const FormData = require('form-data');

/* ------------------------------------------------------------------------
 * CONTEXT PRIMING
 * ------------------------------------------------------------------------
 * Two separate prompts, deliberately different in style, because Whisper
 * (via Groq) and Gemini work fundamentally differently:
 *
 *  - Whisper's "prompt" field is NOT an instruction the model follows. It's
 *    prior context tokens that bias vocabulary/style. It works best as a
 *    dense list of likely words and phrases, not sentences telling it what
 *    to do — and it's capped at roughly 224 tokens, so keep it tight.
 *
 *  - Gemini genuinely follows instructions, so it benefits from the fuller
 *    explanation, including the *reasoning* behind the number-format rule
 *    below — that's context Whisper literally cannot use, but Gemini can.
 * ---------------------------------------------------------------------- */

const WHISPER_VOCAB_HINT =
  "Nigerian market trader transaction, mixed Yoruba, Nigerian Pidgin, and " +
  "English. owó, naira, ra, ta, jẹ́, kọọkan, ọgọrun, igba, ọọdunrun, irinwo, " +
  "ẹgbẹrun, tomati, ata, ẹran, epo, basket, bag, I buy am, dem pay me, " +
  "I don sell am, sold, bought, expense, today, yesterday.";

const GEMINI_TRANSCRIPTION_INSTRUCTION = `
You are transcribing audio from a small-scale Nigerian market trader
describing a sale, purchase, or expense out loud. The speech is a natural,
unscripted mix of Yoruba, Nigerian Pidgin, and English ("code-switching") —
this is completely normal for this speaker population, not an error in the
recording. The speaker may be older and may not read or write English
fluently, so expect informal, conversational phrasing, not textbook grammar.

CRITICAL PATTERN — read carefully: quantities and prices in this kind of
speech are very frequently spoken as plain English numbers even inside an
otherwise Yoruba or Pidgin sentence — for example, a sentence built entirely
in Yoruba will often still say "800" in English rather than the Yoruba word
for it. Transcribe every number exactly as it was actually spoken. Do not
convert, round, or translate it into a different language or format.

If a price or quantity IS spoken as a Yoruba number word instead of a
digit, transcribe the Yoruba word as heard — do not convert it to a digit
yourself, a later processing step handles that conversion using this
reference: ọgọrun = 100, igba = 200, ọọdunrun = 300, irinwo = 400,
ẹgbẹrun = 1000.

Common transaction vocabulary you may hear: owó (money), ra (buy), ta (sell),
jẹ́ (cost/equals), kọọkan (each), naira, tomati (tomato), ata (pepper),
ẹran (meat), epo (oil), "I buy am", "dem pay me", "I don sell am".

Transcribe exactly what is said, in whichever language(s) it was spoken in.
Do NOT translate to English. Do NOT summarize or paraphrase. Do NOT add
punctuation, commentary, or formatting beyond the spoken words themselves.
Respond with the transcription text only.
`.trim();

/* ------------------------------------------------------------------------
 * PROVIDER FUNCTIONS
 * ---------------------------------------------------------------------- */

const transcribeWithGroq = async (buffer, filename, mimetype, modelName, apiKey) => {
  const formData = new FormData();
  formData.append('file', buffer, { filename, contentType: mimetype });
  formData.append('model', modelName);
  formData.append('prompt', WHISPER_VOCAB_HINT);
  formData.append('temperature', '0');

  const response = await axios.post(
    'https://api.groq.com/openai/v1/audio/transcriptions',
    formData,
    { headers: { ...formData.getHeaders(), Authorization: `Bearer ${apiKey}` } }
  );

  return response.data.text;
};

const transcribeWithGemini = async (buffer, mimetype, modelName, apiKey) => {
  const ai = new GoogleGenAI({ apiKey });

  const audioPart = {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType: mimetype || 'audio/webm',
    },
  };

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [audioPart, { text: GEMINI_TRANSCRIPTION_INSTRUCTION }],
    config: { temperature: 0.1 },
  });

  if (!response.text) {
    throw new Error('Gemini returned no text.');
  }
  return response.text.trim();
};

/* ------------------------------------------------------------------------
 * PROVIDER ORDERING — CONFIG-DRIVEN, NOT HARDCODED
 * ------------------------------------------------------------------------
 * Whisper-family models are documented in current research to specifically
 * struggle with mid-sentence language switching (as opposed to single-
 * language accented speech, which they handle reasonably well). Gemini's
 * broader instruction-following *may* handle this better in practice for
 * your speaker population — but "may" is doing real work in that sentence.
 * Don't take that on faith: record ~10-15 real sample sentences from actual
 * target users, run them through both orders, and compare error rates
 * before your demo. Flip TRANSCRIPTION_PRIMARY to whichever wins.
 * ---------------------------------------------------------------------- */
const PRIMARY_PROVIDER = (process.env.TRANSCRIPTION_PRIMARY || 'gemini').toLowerCase();

const transcribeAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No audio file provided' });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    const geminiApiKey = process.env.GEMMA_API_KEY;

    const groqModels = [
      process.env.GROQ_AUDIO_MODEL_1 || 'whisper-large-v3',
      process.env.GROQ_AUDIO_MODEL_2 || 'distil-whisper-large-v3-en',
      process.env.GROQ_AUDIO_MODEL_3 || 'whisper-large-v3-turbo',
    ];

    // NOTE: for a FALLBACK path (rarely invoked) prefer a Pro-tier Gemini
    // model over a "flash-lite" tier. Flash-lite trades accuracy for speed
    // you don't need here — check aistudio.google.com for the strongest
    // currently-available audio-capable model and use that.
    const geminiModel = process.env.FALLBACK_GEMINI_AUDIO_MODEL;

    const buffer = req.file.buffer;
    const mimetype = req.file.mimetype || 'audio/webm';
    const filename = req.file.originalname || 'recording.webm';

    const attemptGroq = async () => {
      let lastError = null;
      for (const model of groqModels) {
        if (!model) continue;
        try {
          console.log(`Attempting transcription with Groq model: ${model}`);
          const text = await transcribeWithGroq(buffer, filename, mimetype, model, groqApiKey);
          if (text) return { transcript: text, provider: 'groq', model };
        } catch (error) {
          console.error(`Groq model ${model} failed:`, error?.response?.data || error.message);
          lastError = error;
        }
      }
      throw lastError || new Error('All Groq models failed.');
    };

    const attemptGemini = async () => {
      console.log(`Attempting transcription with Gemini model: ${geminiModel}`);
      const text = await transcribeWithGemini(buffer, mimetype, geminiModel, geminiApiKey);
      return { transcript: text, provider: 'gemini', model: geminiModel };
    };

    const providerChain =
      PRIMARY_PROVIDER === 'groq'
        ? [attemptGroq, attemptGemini]
        : [attemptGemini, attemptGroq];

    let result = null;
    let lastError = null;

    for (const attempt of providerChain) {
      try {
        result = await attempt();
        if (result?.transcript) break;
      } catch (error) {
        lastError = error;
      }
    }

    if (!result) {
      return res.status(500).json({
        message: 'All transcription services failed.',
        error: lastError?.message || 'Unknown error',
      });
    }

    return res.status(200).json({
      message: 'Audio transcribed successfully',
      transcript: result.transcript.trim(),
      // Surfacing which provider/model actually served the request lets you
      // log real-world win rates and make the A/B call above with data
      // instead of guesswork.
      meta: { provider: result.provider, model: result.model },
    });
  } catch (error) {
    console.error('Audio transcription fatal error:', error);
    return res.status(500).json({ message: 'Failed to process audio. Try again later.' });
  }
};

module.exports = transcribeAudio;