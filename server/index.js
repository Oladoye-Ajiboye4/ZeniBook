const mongoose = require('./connection/connection')
const handleSignup = require('./auth/signup')
const handleSignin = require('./auth/signin')
const manualSignup = require('./auth/manualSignup')
const manualSignin = require('./auth/manualSignin')
const getDashboard = require('./pages/getDashboard')
const processEntry = require('./pages/processEntry')
const exportLedgerEntries = require('./pages/exportLedgerEntries')
const forgotPassword = require('./auth/forgotPassword')
const resetPassword = require('./auth/resetPassword')
const express = require('express')
require('dotenv').config()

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
app.get('/getDashboard', getDashboard)

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
})
