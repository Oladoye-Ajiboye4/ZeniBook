# ZeniBook: Gemma 4 AI Integration Technical Documentation

## Overview
ZeniBook is a precision ledger application designed for local traders (specifically in the Ogbomoso market) to log sales, expenses, and market notes without stress. The core intelligence driving ZeniBook is powered by the **Gemma 4** model (specifically `gemma-4-31b-it`), which serves as an AI bookkeeping copilot. 

This documentation focuses solely on the integration, prompt engineering, and architectural patterns used to harness Gemma 4's capabilities within the ZeniBook ecosystem.

---

## Architecture & Integration Strategy

ZeniBook leverages the `@google/genai` SDK to interface with Gemma 4. The integration is broken down into three primary pillars:
1. **Intelligent Ledger Extraction** (Text-to-JSON)
2. **Context-Aware Audio Transcription** (Speech-to-Text)
3. **Continuous Learning** (RLHF Pipeline)

### 1. Intelligent Ledger Extraction (`gemmaLedgerService.js`)
The core functionality of ZeniBook relies on converting unstructured, conversational transaction notes into strict, structured JSON data. 

#### System Instruction & Prompt Engineering
ZeniBook utilizes a highly specific system prompt (`gemmaTrainingData.txt`) to prime the model. Key prompt engineering strategies include:
- **Code-Switching Support**: Gemma 4 is instructed to understand and process natural, unscripted mixes of English, Yoruba, and Nigerian Pidgin. It successfully identifies phrases like *"owó wọlé"*, *"ta"*, *"ra"*, and *"dem pay me"*.
- **Ambiguity Handling**: Instead of hallucinating missing data, Gemma 4 is instructed to identify ambiguities. If a transaction amount or item name is missing, it sets a `needsFollowUp` flag and generates specific, plain-English follow-up questions (e.g., *"What is the total amount for this entry?"*).
- **Strict Output Schema**: The service utilizes Gemma's `responseJsonSchema` capability to enforce a rigid output shape, guaranteeing type safety for downstream database operations.

#### Graceful Degradation
To ensure high availability, the service implements a regex-based `fallbackAnalyze` method. If the Gemma API is unreachable, the system uses keyword matching to approximate the transaction type (sale vs. expense) and extract monetary amounts, ensuring the trader can still record entries.

### 2. Context-Aware Audio Transcription (`transcribeAudio.js`)
For voice entries, ZeniBook utilizes advanced context-priming to improve transcription accuracy for specific demographics.

- **Demographic Context**: The prompt informs the model that it is listening to a small-scale Nigerian market trader. It explicitly tells the model *not* to translate the audio to English, but to transcribe exactly what is said.
- **Number Parsing Logic**: A critical insight baked into the prompt is the tendency for traders to use English numbers within Yoruba sentences (e.g., saying "800" instead of "ẹgbẹrun"). The model is instructed to capture these numbers exactly as spoken, preventing aggressive auto-translation.
- **Provider Redundancy**: The transcription service dynamically falls back between Gemini and Whisper (via Groq), allowing the system to use the most accurate model based on real-world testing.

### 3. Continuous Learning via RLHF (`saveLedgerEntries.js`)
To continually improve Gemma 4's extraction accuracy, ZeniBook implements a lightweight **Reinforcement Learning from Human Feedback (RLHF)** loop.

When a user reviews the AI-generated draft and makes manual corrections before saving the ledger entry:
1. The system calculates the exact differences between the `originalDraft` (AI prediction) and the final submitted data.
2. If differences exist, it logs the `rawEntry`, `originalLanguage`, `aiPrediction`, `userCorrection`, and the calculated `differences`.
3. This payload is appended to `gemmaTrainingData_RLHF.jsonl`.
4. This high-quality, human-verified dataset is continuously collected to fine-tune future iterations of the Gemma model, specifically adapting it to the unique vocabulary of the user base.

---


## Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB cluster
- Gemma 4 API Key (via Google GenAI SDK)
- Groq API Key (for Whisper audio fallback)

### 1. Server Setup
```bash
cd server
npm install
```
Create a `.env` file in the `server` directory using the provided variables:
```env
URI=mongodb+srv://<your_mongo_uri>
PORT=5566
APP_URL='http://localhost:5173'
JWT_SECRET='your_jwt_secret'

GEMMA_API_KEY='your_gemma_api_key'
GEMMA_MODEL='gemma-4-31b-it'

GROQ_API_KEY='your_groq_api_key'
GROQ_AUDIO_MODEL_1=whisper-large-v3

FALLBACK_GEMINI_AUDIO_MODEL=gemini-3.5-flash
```
Run the backend:
```bash
node index.js
```

### 2. Client Setup
```bash
cd client
npm install
```
Start the frontend dev server:
```bash
npm run dev
```

---

## How to Use ZeniBook

1. **Access the App**: Navigate to `http://localhost:5173` and create an account.
2. **Log a Transaction**: Go to the dashboard and add a new entry. You can type natively in English, Yoruba, or Pidgin (e.g., *"sold 2 bags of rice for 45,000 to Iya Kemi"*).
3. **Voice Entries**: Click the microphone icon to record a transaction. Speak naturally; the context-aware models will transcribe it.
4. **AI Processing**: Gemma 4 will instantly parse your unstructured entry into a structured ledger row (Sale/Expense, Amount, Item, Date).
5. **Continuous Learning (RLHF)**: Review the AI's draft. If you manually correct any values (like changing the predicted category), ZeniBook records your correction and uses it to further refine Gemma's accuracy!

---

## Demo

🎥 **[![Watch the demo](thumbnail.png)](https://drive.google.com/file/d/1Wxa2atMohK8HtbR1pLIuLK3rQR4BIubZ/view?usp=drive_link)**

