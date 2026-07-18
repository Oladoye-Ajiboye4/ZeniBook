const mongoose = require('./connection/connection')
const handleSignup = require('./auth/signup')
const handleSignin = require('./auth/signin')
const manualSignup = require('./auth/manualSignup')
const manualSignin = require('./auth/manualSignin')
const getDashboard = require('./pages/getDashboard')
const processEntry = require('./pages/processEntry')
const exportLedgerEntries = require('./pages/exportLedgerEntries')
const saveLedgerEntries = require('./pages/saveLedgerEntries')
const transcribeAudio = require('./pages/transcribeAudio')
const parseReceipt = require('./pages/parseReceipt')
const forgotPassword = require('./auth/forgotPassword')
const resetPassword = require('./auth/resetPassword')
const businessController = require('./pages/business.controller')
const tableController = require('./pages/table.controller')
const analyzeLedger = require('./pages/analyze.controller')
const i18nController = require('./pages/i18n.controller')
const express = require('express')
const multer = require('multer')
require('dotenv').config()

const upload = multer({ storage: multer.memoryStorage() })
const app = express()
const cors = require('cors')

const allowedOrigins = [
    process.env.APP_URL,
    process.env.LIVE_FRONTEND_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173'
].filter(Boolean)

const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true)
        }

        return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    methods: ['GET', 'POST', 'OPTIONS', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Length'],
    credentials: true,
    maxAge: 86400,
}

app.use(cors(corsOptions))
app.options(/.*/, cors(corsOptions))
app.use(express.json())

const PORT = process.env.PORT || process.env.port || 7890;

app.post('/handle-signup', handleSignup)
app.post('/handle-signin', handleSignin)
app.post('/manual-signup', manualSignup)
app.post('/manual-signin', manualSignin)
app.post('/forgot-password', forgotPassword)
app.post('/reset-password', resetPassword)
app.post('/process-entry', processEntry)
app.post('/export-ledger-entries', exportLedgerEntries)
app.post('/save-entries', saveLedgerEntries)
app.post('/transcribe-audio', upload.single('audio'), transcribeAudio)
app.post('/parse-receipt', upload.single('receipt'), parseReceipt)
app.get('/getDashboard', getDashboard)

app.get('/business-profiles', businessController.getBusinessProfiles)
app.post('/business-profiles', businessController.createBusinessProfile)

app.get('/table-sessions', tableController.getTableSessions)
app.post('/table-sessions', tableController.createTableSession)
app.put('/table-sessions/:tableId', tableController.updateTableSession)

app.post('/analyze-ledger', analyzeLedger)

app.get('/api/i18n/:langCode', i18nController.getLanguageDictionary)
app.patch('/api/users/me', i18nController.updatePreferredLanguage)

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
})
