import { useState } from 'react';
import { Receipt, Sparkles, Download, RotateCcw, Plus, X, Hash, CheckCircle } from 'lucide-react';
import { generateDocument, reviseDocument } from '../services/apiService';
import { exportToPDF } from '../services/pdfService';
import { useApp } from '../context/AppContext';
import DocumentPreview from '../components/DocumentPreview/DocumentPreview';

/* ... (currency map and initial forms) ... */
const CURRENCY_MAP = {
    USD: { symbol: '$', locale: 'en-US' },
    IDR: { symbol: 'Rp', locale: 'id-ID' },
    EUR: { symbol: '€', locale: 'de-DE' },
    GBP: { symbol: '£', locale: 'en-GB' },
};

const initialForm = {
    companyName: '',
    companyAddress: '',
    companyEmail: '',
    companyPhone: '',
    clientName: '',
    clientAddress: '',
    clientEmail: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    taxRate: '10',
    currency: 'USD',
    notes: '',
    bankDetails: '',
};

const emptyItem = { description: '', quantity: 1, unitPrice: 0 };

export default function InvoiceGenerator() {
    const [form, setForm] = useState(initialForm);
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [revising, setRevising] = useState(false);
    const [meta, setMeta] = useState(null);
    const [isPaid, setIsPaid] = useState(false);
    const [currentDocId, setCurrentDocId] = useState(null);
    const { addDocument, updateDocument, addToast, getDocumentsByType } = useApp();

    const cur = CURRENCY_MAP[form.currency] || CURRENCY_MAP.USD;

    const formatCurrency = (amount) => {
        if (form.currency === 'IDR') {
            return `Rp${Math.round(amount).toLocaleString('id-ID')}`;
        }
        return `${cur.symbol}${Number(amount).toLocaleString(cur.locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleItemChange = (index, field, value) => {
        setItems((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: field === 'description' ? value : Number(value) } : item
            )
        );
    };

    const addItem = () => setItems([...items, { ...emptyItem }]);

    const removeItem = (index) => {
        if (items.length <= 1) return;
        setItems(items.filter((_, i) => i !== index));
    };

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const tax = subtotal * (Number(form.taxRate) / 100);
    const total = subtotal + tax;

    const generateInvoiceId = () => {
        const year = new Date().getFullYear();
        const existingInvoices = getDocumentsByType('invoice');
        let maxNum = 0;

        existingInvoices.forEach((doc) => {
            const match = doc.inputData?.invoiceNumber?.match(/INV-\d{4}-(\d{4})/);
            if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNum) maxNum = num;
            }
        });

        const nextNum = String(maxNum + 1).padStart(4, '0');
        const newId = `INV-${year}-${nextNum}`;
        setForm((prev) => ({ ...prev, invoiceNumber: newId }));
        addToast(`Invoice ID generated: ${newId}`, 'success');
    };

    const handleGenerate = async () => {
        if (!form.companyName || !form.clientName || items.every((i) => !i.description)) {
            addToast('Please fill in company, client, and at least one item', 'error');
            return;
        }

        if (!form.invoiceNumber) {
            addToast('Please generate or enter an Invoice ID', 'error');
            return;
        }

        setLoading(true);
        setOutput('');
        setIsPaid(false);

        try {
            const result = await generateDocument('invoice', { ...form, items });
            setOutput(result.document);
            setMeta(result.meta);

            const docId = Date.now().toString();
            setCurrentDocId(docId);
            addDocument({
                id: docId,
                type: 'invoice',
                title: `Invoice ${form.invoiceNumber} — ${form.clientName}`,
                content: result.document,
                inputData: { ...form, items },
                meta: result.meta,
                isPaid: false,
                createdAt: new Date().toISOString(),
            });

            addToast('Invoice generated successfully!', 'success');
        } catch (err) {
            addToast(`Error: ${err.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsPaid = () => {
        if (!currentDocId) return;
        setIsPaid(true);
        updateDocument(currentDocId, { isPaid: true });
        addToast('Invoice marked as Paid!', 'success');
    };

    const handleExportPDF = () => {
        exportToPDF('document-preview', `Invoice_${form.invoiceNumber}`);
        addToast('PDF exported!', 'success');
    };

    const handleRevision = async (comment) => {
        setRevising(true);
        try {
            const result = await reviseDocument('invoice', output, comment);
            setOutput(result.document);
            setMeta(result.meta);

            // Only update context if we have a current doc
            if (currentDocId) {
                updateDocument(currentDocId, { content: result.document, meta: result.meta });
            }

            addToast('Invoice revised successfully!', 'success');
        } catch (err) {
            addToast(`Revision error: ${err.message}`, 'error');
        } finally {
            setRevising(false);
        }
    };

    const handleReset = () => {
        setForm({ ...initialForm });
        setItems([{ ...emptyItem }]);
        setOutput('');
        setMeta(null);
        setIsPaid(false);
        setCurrentDocId(null);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 className="page-title">Invoice Generator</h1>
                    <p className="page-subtitle">Create professional invoices</p>
                </div>
                {output && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" onClick={handleReset}><RotateCcw size={14} /> New</button>
                        {!isPaid && (
                            <button className="btn btn-secondary" onClick={handleMarkAsPaid} style={{ color: 'var(--accent-emerald)', borderColor: 'var(--accent-emerald)' }}>
                                <CheckCircle size={14} /> Mark as Paid
                            </button>
                        )}
                        <button className="btn btn-primary" onClick={handleExportPDF}><Download size={14} /> Export PDF</button>
                    </div>
                )}
            </div>

            <div className="generator-layout">
                <div className="generator-form">
                    <div className="card">
                        {/* Company Info */}
                        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '12px' }}>From (Your Company)</h3>

                        <div className="form-group">
                            <label className="form-label">Company Name *</label>
                            <input className="form-input" name="companyName" value={form.companyName} onChange={handleChange} placeholder="e.g. Acme Solutions" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Address</label>
                            <input className="form-input" name="companyAddress" value={form.companyAddress} onChange={handleChange} placeholder="Company address" />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input className="form-input" name="companyEmail" value={form.companyEmail} onChange={handleChange} placeholder="email@company.com" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input className="form-input" name="companyPhone" value={form.companyPhone} onChange={handleChange} placeholder="+62 xxx" />
                            </div>
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                        {/* Client Info */}
                        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: '12px' }}>Bill To (Client)</h3>

                        <div className="form-group">
                            <label className="form-label">Client Name *</label>
                            <input className="form-input" name="clientName" value={form.clientName} onChange={handleChange} placeholder="Client or company name" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Client Address</label>
                            <input className="form-input" name="clientAddress" value={form.clientAddress} onChange={handleChange} placeholder="Client address" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Client Email</label>
                            <input className="form-input" name="clientEmail" value={form.clientEmail} onChange={handleChange} placeholder="client@email.com" />
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                        {/* Invoice Details */}
                        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-emerald)', marginBottom: '12px' }}>Invoice Details</h3>

                        {/* Invoice ID row — input + generate button */}
                        <div className="form-group">
                            <label className="form-label">Invoice ID</label>
                            <div className="invoice-id-row">
                                <input
                                    className="form-input"
                                    name="invoiceNumber"
                                    value={form.invoiceNumber}
                                    onChange={handleChange}
                                    placeholder="Click Generate →"
                                    readOnly
                                />
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={generateInvoiceId}
                                    title="Auto-generate next Invoice ID"
                                    style={{ whiteSpace: 'nowrap' }}
                                >
                                    <Hash size={12} /> Generate
                                </button>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input className="form-input" name="invoiceDate" type="date" value={form.invoiceDate} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Due Date</label>
                                <input className="form-input" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Tax Rate (%)</label>
                                <input className="form-input" name="taxRate" type="number" value={form.taxRate} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Currency</label>
                                <select className="form-select" name="currency" value={form.currency} onChange={handleChange}>
                                    <option value="USD">USD ($)</option>
                                    <option value="IDR">IDR (Rp)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                        {/* Items */}
                        <div className="invoice-items">
                            <div className="invoice-items-header">
                                <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-amber)' }}>Items / Services</h3>
                                <button className="btn btn-sm btn-secondary" onClick={addItem}><Plus size={12} /> Add</button>
                            </div>

                            {items.map((item, i) => (
                                <div key={i} className="invoice-item-row">
                                    <div className="form-group">
                                        <input className="form-input" placeholder="Description" value={item.description}
                                            onChange={(e) => handleItemChange(i, 'description', e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <input className="form-input" type="number" placeholder="Qty" value={item.quantity}
                                            onChange={(e) => handleItemChange(i, 'quantity', e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <input className="form-input" type="number" placeholder="Price" value={item.unitPrice}
                                            onChange={(e) => handleItemChange(i, 'unitPrice', e.target.value)} />
                                    </div>
                                    <button className="remove-item-btn" onClick={() => removeItem(i)} disabled={items.length <= 1}>
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}

                            {/* Summary — currency-aware */}
                            <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--text-muted)' }}>
                                    <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--text-muted)' }}>
                                    <span>Tax ({form.taxRate}%)</span><span>{formatCurrency(tax)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: 'var(--text-primary)', fontSize: '15px', borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '4px' }}>
                                    <span>Total</span><span>{formatCurrency(total)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Bank Details</label>
                            <textarea className="form-textarea" name="bankDetails" value={form.bankDetails} onChange={handleChange}
                                placeholder="Bank name, account number, etc." rows={2} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Notes</label>
                            <textarea className="form-textarea" name="notes" value={form.notes} onChange={handleChange}
                                placeholder="Payment terms, thank you note, etc." rows={2} />
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={loading} style={{ width: '100%' }}>
                            {loading ? (<><span className="spinner" /> Generating...</>) : (<><Sparkles size={16} /> Generate Invoice</>)}
                        </button>
                    </div>
                </div>

                <div className="generator-output card">
                    {loading ? (
                        <div className="generating-indicator">
                            <div className="spinner spinner-lg" />
                            <p className="generating-text">AI is generating your Invoice...</p>
                            <div className="generating-dots"><span /><span /><span /></div>
                        </div>
                    ) : output ? (
                        <>
                            {meta && (
                                <div style={{ padding: '12px 32px 0', display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                    <span>Provider: {meta.provider}</span>
                                    <span>Model: {meta.model}</span>
                                </div>
                            )}
                            <DocumentPreview content={output} onRevise={handleRevision} revising={revising} isPaid={isPaid} />
                        </>
                    ) : (
                        <div className="output-placeholder">
                            <Receipt size={48} />
                            <h3>Invoice Preview</h3>
                            <p>Fill in company info, client info, and items to generate a professional invoice.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
