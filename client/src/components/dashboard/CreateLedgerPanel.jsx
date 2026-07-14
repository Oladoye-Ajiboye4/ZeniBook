import React, { useState, useRef } from 'react';
import axios from 'axios';
import { apiUrl } from '../../utils/api';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
    Sparkles,
    Globe,
    Mic,
    Camera,
    SendHorizontal,
} from 'lucide-react';




const CreateLedgerPanel = () => {
    const textareaRef = useRef(null);
    const voiceButtonRef = useRef(null);
    const [inputMode, setInputMode] = useState('Auto-detect');
    const [entry, setEntry] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [rows, setRows] = useState([]);
    const [followUpQuestions, setFollowUpQuestions] = useState([]);
    const [source, setSource] = useState('text');
    const [error, setError] = useState('');

    const normalizedEntry = entry.trim();
    const canProcess = normalizedEntry.length >= 3 && !isProcessing;
    const inputModes = ['Auto-detect', 'English only', 'Pidgin friendly'];

    useGSAP(() => {
        const pulse = gsap.to(voiceButtonRef.current, {
            scale: 1.03,
            duration: 1.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
        });

        return () => pulse.kill();
    }, []);

    const createRow = (analysis, rawEntry, rowSource) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        rawEntry,
        source: rowSource,
        detectedLanguage: analysis.detectedLanguage || 'unknown',
        status: analysis.status || 'ready',
        needsFollowUp: Boolean(analysis.needsFollowUp),
        followUpQuestions: Array.isArray(analysis.followUpQuestions) ? analysis.followUpQuestions : [],
        missingFields: Array.isArray(analysis.missingFields) ? analysis.missingFields : [],
        confidence: analysis.confidence ?? 0,
        type: analysis.draft?.type || null,
        itemName: analysis.draft?.itemName || '',
        quantity: analysis.draft?.quantity ?? '',
        unit: analysis.draft?.unit || '',
        unitPrice: analysis.draft?.unitPrice ?? '',
        totalAmount: analysis.draft?.totalAmount ?? '',
        counterpartyName: analysis.draft?.counterpartyName || '',
        entryDate: analysis.draft?.entryDate || new Date().toISOString().slice(0, 10),
        confidenceNote: analysis.draft?.confidenceNote || '',
    });

    const insertPrompt = (prompt, nextSource) => {
        setSource(nextSource);
        setEntry((current) => {
            const base = current.trim();
            if (!base) {
                return prompt;
            }

            return `${prompt} ${base}`.trim();
        });

        window.requestAnimationFrame(() => {
            textareaRef.current?.focus();
            textareaRef.current?.setSelectionRange?.(textareaRef.current.value.length, textareaRef.current.value.length);
        });
    };

    const handleProcess = async () => {
        if (!canProcess) {
            setError('Type at least 3 characters to continue.');
            return;
        }

        setIsProcessing(true);
        setFollowUpQuestions([]);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const result = await axios.post(
                apiUrl('process-entry'),
                {
                    entry: normalizedEntry,
                    source,
                    preferredLanguage: inputMode,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            const analysis = result.data.analysis;
            const row = createRow(analysis, normalizedEntry, source);
            setRows((currentRows) => [...currentRows, row]);
            setFollowUpQuestions(analysis.followUpQuestions || []);
            setEntry('');
            setSource('text');

            gsap.from('[data-ledger-draft]', {
                y: 18,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out',
            });
        } catch (requestError) {
            setError(requestError?.response?.data?.message || 'Unable to process this note right now.');
        } finally {
            setIsProcessing(false);
        }
    };

    const animateTap = (target) => {
        if (!target) {
            return;
        }

        gsap.fromTo(target, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
    };

    const updateRow = (rowId, field, value) => {
        setRows((currentRows) => currentRows.map((row) => {
            if (row.id !== rowId) {
                return row;
            }

            return { ...row, [field]: value };
        }));
    };

    const addBlankRow = () => {
        setRows((currentRows) => [
            ...currentRows,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                rawEntry: '',
                source: 'text',
                detectedLanguage: 'unknown',
                status: 'ready',
                needsFollowUp: false,
                followUpQuestions: [],
                missingFields: [],
                confidence: 0,
                type: 'expense',
                itemName: '',
                quantity: '',
                unit: '',
                unitPrice: '',
                totalAmount: '',
                counterpartyName: '',
                entryDate: new Date().toISOString().slice(0, 10),
                confidenceNote: '',
            },
        ]);
    };

    const deleteRow = (rowId) => {
        setRows((currentRows) => currentRows.filter((row) => row.id !== rowId));
    };

    const downloadLedger = async (format) => {
        if (!rows.length) {
            setError('Add at least one row before exporting.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                apiUrl('export-ledger-entries'),
                { rows, format },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    responseType: 'blob',
                },
            );

            const blob = new Blob([response.data], {
                type: format === 'pdf'
                    ? 'application/pdf'
                    : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const url = window.URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = format === 'pdf' ? 'zeniBook-ledger.pdf' : 'zeniBook-ledger.xlsx';
            anchor.click();
            window.URL.revokeObjectURL(url);
        } catch (downloadError) {
            setError(downloadError?.response?.data?.message || 'Unable to export the table right now.');
        }
    };

    const modeLabel = `Input mode: ${inputMode}`;

    return (
        <section className="mx-auto grid max-w-5xl gap-5">
            <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">The AI entry sandbox</p>
                        <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Write, speak, or attach a receipt.</h2>
                        <p className="mt-3 text-lg leading-relaxed text-slate-600">The ledger parses one clean note at a time and reveals the verification table only after the input is valid.</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-500">
                            <Sparkles className="h-7 w-7" />
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setInputMode((current) => {
                                    const currentIndex = inputModes.indexOf(current);
                                    return inputModes[(currentIndex + 1) % inputModes.length];
                                });
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition active:scale-95"
                        >
                            <Globe className="h-4 w-4" />
                            {modeLabel}
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex flex-col items-center justify-center">
                    <div className="w-full max-w-3xl rounded-4xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                ref={voiceButtonRef}
                                type="button"
                                onClick={(event) => {
                                    setIsListening((current) => !current);
                                    insertPrompt('Voice note: ', 'voice');
                                    animateTap(event.currentTarget);
                                }}
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-indigo-500 px-4 text-base font-semibold text-white shadow-[0_18px_32px_-22px_rgba(99,102,241,0.9)] transition"
                            >
                                <Mic className="h-5 w-5" />
                                <span>{isListening ? 'Listening...' : 'Record voice'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={(event) => {
                                    insertPrompt('Receipt note: ', 'photo');
                                    animateTap(event.currentTarget);
                                }}
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-4 text-base font-semibold text-teal-700 transition"
                            >
                                <Camera className="h-5 w-5" />
                                <span>Add receipt note</span>
                            </button>
                        </div>

                        <label className="mt-4 block">
                            <span className="mb-2 block text-lg font-semibold text-slate-900">Transaction note</span>
                            <textarea
                                ref={textareaRef}
                                value={entry}
                                onChange={(event) => {
                                    setEntry(event.target.value);
                                    setError('');
                                }}
                                rows={7}
                                placeholder="Example: Sold 2 bags of rice for 45,000 naira to Iya Kemi."
                                className="min-h-64 w-full resize-none rounded-[1.75rem] border border-slate-200 bg-white p-5 text-lg text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                            />
                        </label>

                        <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                            <p>Keep it short and specific. You can mention sales, expenses, quantity, and amount.</p>
                            <p className="font-semibold text-slate-700">{canProcess ? 'Ready to process' : 'Type at least 3 characters to continue.'}</p>
                        </div>

                        {error ? <p className="mt-3 text-base font-semibold text-rose-600">{error}</p> : null}

                        <button
                            type="button"
                            onClick={(event) => {
                                animateTap(event.currentTarget);
                                handleProcess();
                            }}
                            disabled={!canProcess}
                            className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl bg-slate-900 px-5 text-lg font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <SendHorizontal className="h-5 w-5" />
                            <span>{isProcessing ? 'Processing entry...' : 'Process entry'}</span>
                        </button>
                    </div>
                </div>
            </div>

            {(followUpQuestions.length > 0 || rows.length > 0) && (
                <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-lg font-semibold text-slate-500">AI verification</p>
                            <h3 className="text-2xl font-black text-slate-900">Editable ledger table</h3>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={addBlankRow} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-slate-700 transition active:scale-95">Add row</button>
                            <button type="button" onClick={() => downloadLedger('xlsx')} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-indigo-200 bg-indigo-50 px-4 text-base font-semibold text-indigo-700 transition active:scale-95">Download Excel</button>
                            <button type="button" onClick={() => downloadLedger('pdf')} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-teal-200 bg-teal-50 px-4 text-base font-semibold text-teal-700 transition active:scale-95">Download PDF</button>
                        </div>
                    </div>

                    {followUpQuestions.length > 0 ? (
                        <div className="mt-4 rounded-[1.75rem] border border-amber-200 bg-amber-50 p-4 text-slate-900">
                            <p className="text-lg font-semibold text-amber-900">Follow-up needed</p>
                            <ul className="mt-2 space-y-2 text-base text-amber-900">
                                {followUpQuestions.map((question) => (
                                    <li key={question}>• {question}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {rows.length > 0 ? (
                        <div className="mt-5 overflow-x-auto rounded-[1.75rem] border border-slate-200 bg-slate-50">
                            <table className="min-w-275 w-full border-collapse text-left">
                                <thead className="bg-white text-sm uppercase tracking-[0.16em] text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3">Item</th>
                                        <th className="px-4 py-3">Qty</th>
                                        <th className="px-4 py-3">Unit</th>
                                        <th className="px-4 py-3">Unit price</th>
                                        <th className="px-4 py-3">Total</th>
                                        <th className="px-4 py-3">Counterparty</th>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3">Language</th>
                                        <th className="px-4 py-3">Confidence</th>
                                        <th className="px-4 py-3">Notes</th>
                                        <th className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((row) => (
                                        <tr key={row.id} className="border-t border-slate-200 bg-white align-top">
                                            <td className="px-4 py-3">
                                                <select value={row.type || 'expense'} onChange={(event) => updateRow(row.id, 'type', event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none">
                                                    <option value="sale">Sale</option>
                                                    <option value="expense">Expense</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3"><input value={row.itemName} onChange={(event) => updateRow(row.id, 'itemName', event.target.value)} className="w-44 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input type="number" value={row.quantity} onChange={(event) => updateRow(row.id, 'quantity', event.target.value)} className="w-24 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input value={row.unit} onChange={(event) => updateRow(row.id, 'unit', event.target.value)} className="w-24 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input type="number" value={row.unitPrice} onChange={(event) => updateRow(row.id, 'unitPrice', event.target.value)} className="w-28 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input type="number" value={row.totalAmount} onChange={(event) => updateRow(row.id, 'totalAmount', event.target.value)} className="w-28 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input value={row.counterpartyName} onChange={(event) => updateRow(row.id, 'counterpartyName', event.target.value)} className="w-40 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3"><input type="date" value={row.entryDate} onChange={(event) => updateRow(row.id, 'entryDate', event.target.value)} className="w-40 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-semibold text-slate-700">{row.detectedLanguage}</div>
                                                <div className="text-xs text-slate-500">{row.source}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-semibold text-slate-900">{row.confidence}%</div>
                                                <div className="mt-2 h-2 w-24 rounded-full bg-slate-100">
                                                    <div className="h-full rounded-full bg-teal-400" style={{ width: `${Math.min(100, Number(row.confidence || 0))}%` }} />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3"><textarea value={row.confidenceNote} onChange={(event) => updateRow(row.id, 'confidenceNote', event.target.value)} rows={2} className="w-56 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none" /></td>
                                            <td className="px-4 py-3">
                                                <button type="button" onClick={() => deleteRow(row.id)} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition active:scale-95">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="mt-4 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-lg text-slate-600">
                            Process a note to create the editable table.
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};

export default CreateLedgerPanel;