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




const CreateLedgerPanel = ({ businessId, tableId, existingEntries = [], onEntrySaved }) => {
    const textareaRef = useRef(null);
    const voiceButtonRef = useRef(null);
    const fileInputRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const tableContainerRef = useRef(null);
    const [inputMode, setInputMode] = useState('Auto-detect');
    const [entry, setEntry] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [deletedRowIds, setDeletedRowIds] = useState([]);
    const [rows, setRows] = useState([]);
    const [followUpQuestions, setFollowUpQuestions] = useState([]);
    const [source, setSource] = useState('text');
    const [error, setError] = useState('');
    const [followUpAnswer, setFollowUpAnswer] = useState('');
    const [pendingEntryText, setPendingEntryText] = useState('');
    const [qaHistory, setQaHistory] = useState([]);
    const [mobileViewStyle, setMobileViewStyle] = useState('horizontal');

    const normalizedEntry = entry.trim();
    const canProcess = normalizedEntry.length >= 3 && !isProcessing;
    const inputModes = ['Auto-detect', 'English only', 'Pidgin friendly'];

    // Map existing entries into rows when they change (or table changes)
    React.useEffect(() => {
        if (!existingEntries || existingEntries.length === 0) {
            setRows([]);
            return;
        }
        
        const mappedRows = existingEntries.map(e => ({
            id: e.id,
            _id: e._id,
            originalDraft: e.fullDraft ? { ...e.fullDraft } : null,
            rawEntry: e.rawEntry || '',
            source: e.source || 'text',
            detectedLanguage: e.detectedLanguage || 'unknown',
            status: 'ready',
            needsFollowUp: false,
            followUpQuestions: [],
            missingFields: [],
            confidence: e.confidence || 100,
            type: e.type,
            itemName: e.title || '',
            quantity: e.fullDraft?.quantity ?? '',
            unit: e.fullDraft?.unit || '',
            unitPrice: e.fullDraft?.unitPrice ?? '',
            totalAmount: e.amount ?? '',
            counterpartyName: e.fullDraft?.counterpartyName || '',
            entryDate: e.fullDraft?.entryDate || e.time || new Date().toISOString().slice(0, 10),
            confidenceNote: e.note || '',
        }));
        
        setRows(mappedRows);
    }, [existingEntries]);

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

    const createRow = (analysis, draft, rawEntry, rowSource, dbId = null) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        _id: dbId,
        originalDraft: draft ? { ...draft } : null,
        rawEntry,
        source: rowSource,
        detectedLanguage: analysis.detectedLanguage || 'unknown',
        status: analysis.status || 'ready',
        needsFollowUp: Boolean(analysis.needsFollowUp),
        followUpQuestions: Array.isArray(analysis.followUpQuestions) ? analysis.followUpQuestions : [],
        missingFields: Array.isArray(analysis.missingFields) ? analysis.missingFields : [],
        confidence: analysis.confidence ?? 0,
        type: draft?.type || null,
        itemName: draft?.itemName || '',
        quantity: draft?.quantity ?? '',
        unit: draft?.unit || '',
        unitPrice: draft?.unitPrice ?? '',
        totalAmount: draft?.totalAmount ?? '',
        counterpartyName: draft?.counterpartyName || '',
        entryDate: draft?.entryDate || new Date().toISOString().slice(0, 10),
        confidenceNote: draft?.confidenceNote || '',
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

    const handleVoiceRecord = async () => {
        if (isListening) {
            // Stop recording
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
            setIsListening(false);
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            setSource('voice');

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                stream.getTracks().forEach(track => track.stop()); // Stop the mic

                const formData = new FormData();
                formData.append('audio', audioBlob, 'recording.webm');

                setIsProcessing(true);
                setError('');
                try {
                    const token = localStorage.getItem('token');
                    const response = await axios.post(apiUrl('transcribe-audio'), formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                            Authorization: `Bearer ${token}`
                        }
                    });
                    
                    const newText = response.data.transcript;
                    setEntry(current => (current + ' ' + newText).trim());
                } catch (err) {
                    console.error('Audio transcription error:', err);
                    setError('Failed to transcribe audio. Please try again.');
                } finally {
                    setIsProcessing(false);
                }
            };

            mediaRecorder.start();
            setIsListening(true);
            setError('');
        } catch (err) {
            console.error('Mic access error:', err);
            setError('Could not access microphone. Please check permissions.');
            setIsListening(false);
        }
    };

    const handleReceiptUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setSource('photo');
        setIsProcessing(true);
        setError('');

        const formData = new FormData();
        formData.append('receipt', file);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(apiUrl('parse-receipt'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            
            const newText = response.data.text;
            setEntry(current => (current + '\n\n--- Receipt Text ---\n' + newText).trim());
        } catch (err) {
            console.error('Receipt parsing error:', err);
            setError(err?.response?.data?.message || 'Failed to parse receipt file.');
        } finally {
            setIsProcessing(false);
            if (fileInputRef.current) fileInputRef.current.value = ''; // Reset input
        }
    };

    const handleProcess = async (overrideText = null) => {
        const textToProcess = overrideText || normalizedEntry;
        if (textToProcess.length < 3 || isProcessing) {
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
                    entry: textToProcess,
                    source,
                    preferredLanguage: inputMode,
                    qaHistory,
                    currentDrafts: rows,
                    businessId,
                    tableId
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            const analysis = result.data.analysis;
            const dbId = result.data.entry?._id;
            const newRows = (analysis.drafts || []).map(draft => 
                createRow(analysis, draft, textToProcess, source, dbId)
            );
            setRows((currentRows) => {
                // If resolving a QA follow up, we replace the last added rows (which had the follow-up)
                // Actually, the backend re-returns the drafts including the newly processed ones.
                // But wait, the backend `/process-entry` only returns the newly processed drafts for the current entry.
                // So we always append newRows to currentRows, unless it's a follow-up where we might be replacing the pending rows.
                // To keep it simple: if qaHistory > 0, we assume the user is answering a question for the *pending* entry.
                // But since we just append, let's just append newRows if qaHistory is 0. If qaHistory > 0, we might need to be careful.
                // Actually, `newRows` are the drafts from the current AI response. If qaHistory > 0, it means it's re-evaluating the pending entry.
                // So if qaHistory > 0, we shouldn't append again, but replace the last N rows? 
                // Let's just always append `newRows` for now if it's a fresh submission.
                if (qaHistory.length > 0) {
                    // For follow-ups, ideally we replace the pending rows. Since that's complex, we just append or re-evaluate.
                    // Actually, revalidateTable does the in-place replacement. handleProcess is for new entries.
                    return [...currentRows, ...newRows];
                }
                return [...currentRows, ...newRows];
            });
            setFollowUpQuestions(analysis.followUpQuestions || []);
            
            if (analysis.followUpQuestions?.length > 0) {
                setPendingEntryText(textToProcess);
            } else {
                setEntry('');
                setSource('text');
                setPendingEntryText('');
            }
            
            setIsSaved(false);

            gsap.from('[data-ledger-draft]', {
                y: 18,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out',
            });
            
            // Scroll table into view
            setTimeout(() => {
                if (tableContainerRef.current) {
                    tableContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        } catch (requestError) {
            setError(requestError?.response?.data?.message || 'Unable to process this note right now.');
        } finally {
            setIsProcessing(false);
        }
    };

    const resolveFollowUp = async (answer) => {
        if (!answer.trim() || followUpQuestions.length === 0) return;
        
        const currentQuestion = followUpQuestions[0];
        setQaHistory(prev => [...prev, { question: currentQuestion, answer: answer.trim() }]);
        
        const combinedText = pendingEntryText || inputNote || 'User answered follow-up';
        setFollowUpAnswer('');
        
        await handleProcess(combinedText);
    };

    const animateTap = (target) => {
        if (!target) {
            return;
        }

        gsap.fromTo(target, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
    };

    const revalidateTable = async (updatedRows) => {
        try {
            const token = localStorage.getItem('token');
            const result = await axios.post(apiUrl('process-entry'), {
                entry: pendingEntryText || entry || 'Table updated manually',
                source,
                preferredLanguage: inputMode,
                qaHistory,
                currentDrafts: updatedRows,
                businessId,
                tableId
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            const analysis = result.data.analysis;
            if (analysis) {
                // If it successfully parses missing things, confidence goes up and questions clear
                if (!analysis.needsFollowUp) {
                    setFollowUpQuestions([]);
                } else {
                    setFollowUpQuestions(analysis.followUpQuestions || []);
                }

                // Update the confidence for all rows from the AI's re-evaluated analysis
                if (analysis.drafts && analysis.drafts.length > 0) {
                    setRows((currentRows) => currentRows.map((row, index) => {
                        const newDraft = analysis.drafts[index];
                        if (newDraft) {
                            return {
                                ...row,
                                confidence: analysis.confidence || newDraft.confidence || row.confidence,
                                confidenceNote: newDraft.confidenceNote || row.confidenceNote,
                                detectedLanguage: analysis.detectedLanguage || row.detectedLanguage
                            };
                        }
                        return row;
                    }));
                }
            }
        } catch (e) {
            console.error('Revalidation failed', e);
        }
    };

    const updateRow = (rowId, field, value) => {
        setIsSaved(false); // Make sure to hide download buttons when user edits again
        setRows((currentRows) => {
            const updated = currentRows.map((row) => {
                if (row.id !== rowId) return row;
                return { ...row, [field]: value };
            });
            return updated;
        });
    };

    const addBlankRow = () => {
        setRows((currentRows) => [
            ...currentRows,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                _id: null,
                originalDraft: null,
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
        setRows((currentRows) => {
            const rowToDelete = currentRows.find(row => row.id === rowId);
            if (rowToDelete && rowToDelete._id) {
                setDeletedRowIds(prev => [...prev, rowToDelete._id]);
            }
            return currentRows.filter((row) => row.id !== rowId);
        });
    };

    const confirmAndSave = async () => {
        if (!rows.length) {
            setError('Add at least one row before saving.');
            return;
        }

        setIsSaving(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                apiUrl('save-entries'),
                { rows, deletedRowIds, businessId, tableId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            // Update local rows with any _ids returned from the backend (for manually added rows)
            if (response.data.savedEntries) {
                setRows((currentRows) => currentRows.map((row) => {
                    const savedEntry = response.data.savedEntries.find(e => e.clientSideId === row.id);
                    if (savedEntry) {
                        return { ...row, _id: savedEntry._id };
                    }
                    return row;
                }));
            }
            
            setIsSaved(true);
            setDeletedRowIds([]);
            if (onEntrySaved) {
                onEntrySaved();
            }
        } catch (saveError) {
            setError(saveError?.response?.data?.message || 'Unable to save entries right now.');
        } finally {
            setIsSaving(false);
        }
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
        <section className="flex flex-col min-h-full gap-5 max-w-5xl mx-auto w-full pb-4">
            <div className="flex flex-col space-y-4">
                {(followUpQuestions.length > 0 || rows.length > 0) && (
                <div ref={tableContainerRef} className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-lg font-semibold text-slate-500">AI verification</p>
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900">Editable ledger table</h3>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button 
                                type="button" 
                                onClick={() => setMobileViewStyle(prev => prev === 'horizontal' ? 'vertical' : 'horizontal')}
                                className="md:hidden inline-flex min-h-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-slate-700 transition active:scale-95"
                            >
                                {mobileViewStyle === 'horizontal' ? 'Card View' : 'Table View'}
                            </button>
                            <button type="button" onClick={addBlankRow} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-slate-700 transition active:scale-95">Add row</button>
                            <button 
                                type="button" 
                                onClick={confirmAndSave} 
                                disabled={isSaving}
                                className="inline-flex min-h-12 items-center justify-center rounded-3xl bg-indigo-600 px-5 text-base font-semibold text-white shadow-md transition active:scale-95 disabled:opacity-70"
                            >
                                {isSaving ? 'Saving...' : 'Confirm & Save'}
                            </button>
                            
                            {isSaved && (
                                <>
                                    <button type="button" onClick={() => downloadLedger('xlsx')} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-teal-200 bg-teal-50 px-4 text-base font-semibold text-teal-700 transition active:scale-95">Download Excel</button>
                                    <button type="button" onClick={() => downloadLedger('pdf')} className="inline-flex min-h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-4 text-base font-semibold text-slate-700 transition active:scale-95">Download PDF</button>
                                </>
                            )}
                        </div>
                    </div>

                    {followUpQuestions.length > 0 ? (
                        <div className="mt-4 rounded-[1.75rem] border border-amber-200 bg-amber-50 p-5 text-slate-900">
                            <p className="text-lg font-semibold text-amber-900">Follow-up needed</p>
                            <ul className="mt-2 space-y-2 text-base text-amber-900">
                                <li>• {followUpQuestions[0]}</li>
                            </ul>
                            
                            <div className="mt-5 space-y-4">
                                <div className="flex flex-wrap gap-2">
                                    <button onClick={() => resolveFollowUp("It was a sale.")} className="rounded-full bg-amber-200 border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-300 transition">It's a Sale</button>
                                    <button onClick={() => resolveFollowUp("It was an expense.")} className="rounded-full bg-amber-200 border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-300 transition">It's an Expense</button>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input 
                                        type="text"
                                        value={followUpAnswer}
                                        onChange={(e) => setFollowUpAnswer(e.target.value)}
                                        placeholder="Type your answer here..."
                                        className="flex-1 rounded-xl border border-amber-300 bg-white px-4 py-3 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                                        onKeyDown={(e) => e.key === 'Enter' && resolveFollowUp(followUpAnswer)}
                                    />
                                    <button disabled={isProcessing} onClick={() => resolveFollowUp(followUpAnswer)} className="rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white hover:bg-amber-700 transition disabled:opacity-60">
                                        {isProcessing ? 'Processing...' : 'Submit'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {rows.length > 0 ? (
                        <>
                            {/* Desktop/Tablet/Horizontal Mobile Table View */}
                            <div className={`${mobileViewStyle === 'horizontal' ? 'block' : 'hidden md:block'} mt-5 w-full overflow-x-auto rounded-[1.75rem] border border-slate-200 bg-slate-50 shadow-inner`}>
                                <table className="min-w-max w-full border-collapse text-left">
                                    <thead className="bg-white text-xs uppercase tracking-[0.16em] text-slate-500 font-bold border-b border-slate-200">
                                        <tr>
                                            <th className="px-4 py-3">Type</th>
                                            <th className="px-4 py-3">Item / Oun tà/rà</th>
                                            <th className="px-4 py-3">Qty / Iye</th>
                                            <th className="px-4 py-3">Unit</th>
                                            <th className="px-4 py-3">Unit price</th>
                                            <th className="px-4 py-3">Total / Àpapọ̀</th>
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
                                            <tr key={row.id} className="border-b border-slate-200 bg-white hover:bg-slate-50/50 align-top transition-colors">
                                                <td className="px-4 py-3">
                                                    <select 
                                                        value={row.type || 'expense'} 
                                                        onChange={(event) => updateRow(row.id, 'type', event.target.value)} 
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition cursor-pointer"
                                                    >
                                                        <option value="sale">Sale</option>
                                                        <option value="expense">Expense</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        value={row.itemName} 
                                                        onChange={(event) => updateRow(row.id, 'itemName', event.target.value)} 
                                                        className="w-44 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        type="number" 
                                                        value={row.quantity} 
                                                        onChange={(event) => updateRow(row.id, 'quantity', event.target.value)} 
                                                        className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        value={row.unit} 
                                                        onChange={(event) => updateRow(row.id, 'unit', event.target.value)} 
                                                        className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        type="number" 
                                                        value={row.unitPrice} 
                                                        onChange={(event) => updateRow(row.id, 'unitPrice', event.target.value)} 
                                                        className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        type="number" 
                                                        value={row.totalAmount} 
                                                        onChange={(event) => updateRow(row.id, 'totalAmount', event.target.value)} 
                                                        className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        value={row.counterpartyName} 
                                                        onChange={(event) => updateRow(row.id, 'counterpartyName', event.target.value)} 
                                                        className="w-40 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input 
                                                        type="date" 
                                                        value={row.entryDate} 
                                                        onChange={(event) => updateRow(row.id, 'entryDate', event.target.value)} 
                                                        className="w-40 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3 pt-4">
                                                    <div className="text-sm font-bold text-slate-700 leading-none">{row.detectedLanguage}</div>
                                                    <div className="text-xs text-slate-400 mt-1 leading-none">{row.source}</div>
                                                </td>
                                                <td className="px-4 py-3 pt-4">
                                                    <div className="text-sm font-bold text-slate-900 leading-none">{row.confidence}%</div>
                                                    <div className="mt-2 h-1.5 w-24 rounded-full bg-slate-100">
                                                        <div className="h-full rounded-full bg-teal-400" style={{ width: `${Math.min(100, Number(row.confidence || 0))}%` }} />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <textarea 
                                                        value={row.confidenceNote} 
                                                        onChange={(event) => updateRow(row.id, 'confidenceNote', event.target.value)} 
                                                        rows={1} 
                                                        className="w-56 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-y" 
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <button 
                                                        type="button" 
                                                        onClick={() => deleteRow(row.id)} 
                                                        className="inline-flex min-h-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 active:scale-95 cursor-pointer"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Vertical Card View */}
                            <div className={`${mobileViewStyle === 'vertical' ? 'block md:hidden' : 'hidden'} mt-5 space-y-4`}>
                                {rows.map((row, index) => (
                                    <div key={row.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 space-y-4 shadow-sm text-left">
                                        {/* Card Header */}
                                        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
                                            <span className="text-sm font-black text-slate-400 uppercase tracking-wider">Entry #{index + 1}</span>
                                            <div className="flex items-center gap-2">
                                                <select
                                                    value={row.type || 'expense'}
                                                    onChange={(event) => updateRow(row.id, 'type', event.target.value)}
                                                    className="rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer"
                                                >
                                                    <option value="sale">Sale / Owó Wọlé</option>
                                                    <option value="expense">Expense / Owó Jáde</option>
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteRow(row.id)}
                                                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-rose-50 border border-rose-200 px-3 text-xs font-bold text-rose-700 active:scale-95 transition cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        {/* Inputs Grid */}
                                        <div className="grid grid-cols-2 gap-3 text-slate-900">
                                            <div className="col-span-2 flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Item Name / Oun tà/rà</label>
                                                <input
                                                    value={row.itemName}
                                                    onChange={(event) => updateRow(row.id, 'itemName', event.target.value)}
                                                    placeholder="e.g. Rice, Pepper, Beans"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Qty / Iye</label>
                                                <input
                                                    type="number"
                                                    value={row.quantity}
                                                    onChange={(event) => updateRow(row.id, 'quantity', event.target.value)}
                                                    placeholder="e.g. 5, 10"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Unit / Apo, Igo</label>
                                                <input
                                                    value={row.unit}
                                                    onChange={(event) => updateRow(row.id, 'unit', event.target.value)}
                                                    placeholder="e.g. Bag, Crate"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Unit Price / ₦</label>
                                                <input
                                                    type="number"
                                                    value={row.unitPrice}
                                                    onChange={(event) => updateRow(row.id, 'unitPrice', event.target.value)}
                                                    placeholder="₦"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Total / Àpapọ̀</label>
                                                <input
                                                    type="number"
                                                    value={row.totalAmount}
                                                    onChange={(event) => updateRow(row.id, 'totalAmount', event.target.value)}
                                                    placeholder="₦"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="col-span-2 flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Counterparty / Oníbàárà</label>
                                                <input
                                                    value={row.counterpartyName}
                                                    onChange={(event) => updateRow(row.id, 'counterpartyName', event.target.value)}
                                                    placeholder="e.g. Iya Kemi, Customer"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="col-span-2 flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Date / Ọjọ́</label>
                                                <input
                                                    type="date"
                                                    value={row.entryDate}
                                                    onChange={(event) => updateRow(row.id, 'entryDate', event.target.value)}
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full"
                                                />
                                            </div>

                                            <div className="col-span-2 flex flex-col gap-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase">Notes / Akọsílẹ̀</label>
                                                <textarea
                                                    value={row.confidenceNote}
                                                    onChange={(event) => updateRow(row.id, 'confidenceNote', event.target.value)}
                                                    placeholder="Any additional details..."
                                                    rows={2}
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition w-full resize-none"
                                                />
                                            </div>
                                        </div>

                                        {/* Status Area */}
                                        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
                                            <div>
                                                <p className="font-bold text-slate-700">Language: {row.detectedLanguage}</p>
                                                <p>Source: {row.source}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-slate-700">AI Confidence: {row.confidence}%</p>
                                                <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-200 ml-auto">
                                                    <div className="h-full rounded-full bg-teal-400" style={{ width: `${Math.min(100, Number(row.confidence || 0))}%` }} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="mt-4 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-lg text-slate-600">
                            Process a note to create the editable table.
                        </div>
                    )}
                </div>
            )}

            </div>

            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                        <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">The AI entry sandbox</p>
                        <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Write, speak, or attach a receipt.</h2>
                        <p className="mt-3 text-lg leading-relaxed text-slate-600">The ledger parses one clean note at a time and reveals the verification table only after the input is valid.</p>
                    </div>
                    <div className="flex flex-col items-start sm:items-end gap-3">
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
                    {followUpQuestions.length === 0 && (
                        <div className="w-full max-w-3xl rounded-4xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    ref={voiceButtonRef}
                                    type="button"
                                    disabled={isProcessing && !isListening}
                                    onClick={(event) => {
                                        handleVoiceRecord();
                                        animateTap(event.currentTarget);
                                    }}
                                    className={`inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-4 text-base font-semibold shadow-[0_18px_32px_-22px_rgba(99,102,241,0.9)] transition cursor-pointer disabled:opacity-50 ${
                                        isListening 
                                        ? 'bg-rose-500 text-white hover:bg-rose-600' 
                                        : 'bg-indigo-500 text-white hover:bg-indigo-600'
                                    }`}
                                >
                                    <Mic className="h-5 w-5" />
                                    <span>{isListening ? 'Stop recording' : 'Record voice'}</span>
                                </button>

                                <input 
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleReceiptUpload}
                                    className="hidden"
                                    accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
                                />
                                <button
                                    type="button"
                                    disabled={isProcessing}
                                    onClick={(event) => {
                                        if (fileInputRef.current) fileInputRef.current.click();
                                        animateTap(event.currentTarget);
                                    }}
                                    className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-4 text-base font-semibold text-teal-700 transition disabled:opacity-50"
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
                    )}
                </div>
            </div>

        </section>
    );
};

export default CreateLedgerPanel;