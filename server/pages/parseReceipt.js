const fs = require('fs');
const path = require('path');
const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const xlsx = require('xlsx');

const parseReceipt = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file provided' });
        }

        const buffer = req.file.buffer;
        const mimeType = req.file.mimetype;
        let extractedText = '';

        if (mimeType.startsWith('image/')) {
            // Use Gemma Vision for images
            const apiKey = process.env.GEMMA_API_KEY;
            const modelName = process.env.GEMMA_MODEL || process.env.GEMMA_MODEL_NAME || 'gemma-4-31b-it';
            
            if (!apiKey) {
                return res.status(500).json({ message: 'GEMMA_API_KEY is missing' });
            }

            const { GoogleGenAI } = require('@google/genai');
            const ai = new GoogleGenAI({ apiKey });
            
            const prompt = `Please carefully transcribe all the text, numbers, calculations, and tables from this image. 
The image might be in low light, have poor handwriting, or be rough. Extract the necessary transaction data (items, quantities, prices, total amounts, dates) as accurately as possible. 
Also, provide a short, catchy 2-4 word title for this transaction/receipt on the very first line prefixed with "TITLE: ".
Then output the rest as plain text.`;

            const response = await ai.models.generateContent({
                model: modelName,
                contents: [
                    prompt,
                    {
                        inlineData: {
                            data: buffer.toString('base64'),
                            mimeType: mimeType
                        }
                    }
                ]
            });
            
            const fullText = response.text || '';
            const lines = fullText.split('\n');
            let suggestedTableName = 'New Ledger Table';
            
            if (lines[0] && lines[0].toUpperCase().startsWith('TITLE:')) {
                suggestedTableName = lines[0].replace(/TITLE:\s*/i, '').trim();
                extractedText = lines.slice(1).join('\n').trim();
            } else {
                extractedText = fullText.trim();
            }
            
            // attach it to response
            return res.status(200).json({
                message: 'File parsed successfully',
                text: extractedText,
                suggestedTableName
            });
        } else if (mimeType === 'application/pdf') {
            // Use pdf-parse for PDFs
            const data = await pdfParse(buffer);
            extractedText = data.text;
        } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || mimeType === 'application/msword') {
            // Use mammoth for Word docs
            const result = await mammoth.extractRawText({ buffer });
            extractedText = result.value;
        } else if (mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || mimeType === 'application/vnd.ms-excel') {
            // Use xlsx for Excel
            const workbook = xlsx.read(buffer, { type: 'buffer' });
            extractedText = workbook.SheetNames.map(sheetName => {
                const sheet = workbook.Sheets[sheetName];
                return xlsx.utils.sheet_to_txt(sheet);
            }).join('\n\n');
        } else {
            return res.status(400).json({ message: 'Unsupported file type.' });
        }

        if (!extractedText.trim()) {
            return res.status(400).json({ message: 'Could not extract text from the file.' });
        }

        return res.status(200).json({
            message: 'File parsed successfully',
            text: extractedText.trim()
        });

    } catch (error) {
        console.error('File parsing error:', error);
        return res.status(500).json({ message: 'Failed to process file. Try again later.' });
    }
};

module.exports = parseReceipt;
