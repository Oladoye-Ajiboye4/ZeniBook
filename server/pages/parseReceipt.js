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
            // Use Tesseract for images
            const { data } = await Tesseract.recognize(buffer, 'eng', {
                // Remove logger to keep console clean in production
            });
            extractedText = data.text;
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
