const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');
const XLSX = require('xlsx');

const normalizeRows = (rows) => rows.map((row, index) => ({
    index: index + 1,
    type: row.type || '',
    itemName: row.itemName || '',
    quantity: row.quantity ?? '',
    unit: row.unit || '',
    unitPrice: row.unitPrice ?? '',
    totalAmount: row.totalAmount ?? '',
    counterpartyName: row.counterpartyName || '',
    entryDate: row.entryDate || '',
    confidenceNote: row.confidenceNote || '',
}));

const verifyToken = (req) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        const error = new Error('Authorization header is missing');
        error.status = 401;
        throw error;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        const error = new Error('Token is missing');
        error.status = 401;
        throw error;
    }

    return jwt.verify(token, process.env.JWT_SECRET);
};

const exportLedgerEntries = async (req, res) => {
    try {
        verifyToken(req);

        const { rows = [], format = 'xlsx', tableName = 'Ledger' } = req.body;

        if (!Array.isArray(rows) || rows.length === 0) {
            return res.status(400).json({ message: 'At least one row is required for export' });
        }

        const exportRows = normalizeRows(rows);
        const safeTableName = tableName.replace(/[^a-z0-9]/gi, '_').toLowerCase();

        if (format === 'pdf') {
            const document = new PDFDocument({ size: 'A4', margin: 40 });
            const chunks = [];

            document.on('data', (chunk) => chunks.push(chunk));
            document.on('end', () => {
                const output = Buffer.concat(chunks);
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', `attachment; filename=zeniBook-${safeTableName}.pdf`);
                res.send(output);
            });

            document.fontSize(18).text(`ZeniBook: ${tableName}`, { align: 'center' });
            document.moveDown();
            exportRows.forEach((row) => {
                document.fontSize(10).text(`${row.index}. ${row.type} | ${row.itemName} | Qty: ${row.quantity} | Total: ${row.totalAmount}`, { continued: false });
                document.fontSize(9).fillColor('gray').text(`Date: ${row.entryDate} | Counterparty: ${row.counterpartyName || 'N/A'}`);
                document.moveDown(0.5);
            });

            document.end();
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(exportRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Ledger');
        const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=zeniBook-${safeTableName}.xlsx`);
        return res.send(buffer);
    } catch (error) {
        console.error('Ledger export failed:', error);

        if (error?.status === 401 || error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token is expired or invalid' });
        }

        return res.status(500).json({ message: 'Unable to export ledger entries' });
    }
};

module.exports = exportLedgerEntries;