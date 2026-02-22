import { useState } from 'react';
import { DollarSign, Sparkles, Download, RotateCcw, Link2, Loader } from 'lucide-react';
import { generateDocument, getSuggestions, reviseDocument } from '../services/apiService';
import { exportToPDF } from '../services/pdfService';
import { useApp } from '../context/AppContext';
import DocumentPreview from '../components/DocumentPreview/DocumentPreview';

const initialForm = {
    projectName: '',
    description: '',
    duration: '',
    currency: 'USD ($)',
    projectTier: 'SME / Scale-up',
    maxBudget: '',
    teamComposition: '',
    techTools: '',
    teamLocation: 'Southeast Asia (Remote)',
    additionalExpenses: '',
    additionalNotes: '',
};

export default function BudgetGenerator() {
    const [form, setForm] = useState(initialForm);
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggesting, setSuggesting] = useState(false);
    const [revising, setRevising] = useState(false);
    const [selectedPRD, setSelectedPRD] = useState(null);
    const [selectedSRS, setSelectedSRS] = useState(null);
    const [meta, setMeta] = useState(null);
    const { addDocument, addToast, getDocumentsByType } = useApp();

    const prdDocs = getDocumentsByType('prd');
    const srsDocs = getDocumentsByType('srs');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleApplySuggestions = async () => {
        if (!selectedPRD && !selectedSRS) return;

        setSuggesting(true);
        try {
            const result = await getSuggestions('budget', {
                prd: selectedPRD?.content || '',
                srs: selectedSRS?.content || '',
            });

            if (result.suggestions && typeof result.suggestions === 'object' && !result.suggestions.raw) {
                const s = result.suggestions;

                const parseToString = (val) => {
                    if (!val) return '';
                    if (typeof val === 'string') return val;
                    if (Array.isArray(val)) return val.map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(', ');
                    if (typeof val === 'object') return JSON.stringify(val);
                    return String(val);
                };

                setForm((prev) => ({
                    ...prev,
                    projectName: s.projectName || prev.projectName,
                    description: s.description || prev.description,
                    duration: s.duration?.toString() || prev.duration,
                    projectTier: s.projectTier || prev.projectTier,
                    maxBudget: s.maxBudget || prev.maxBudget,
                    teamComposition: parseToString(s.teamComposition) || prev.teamComposition,
                    techTools: parseToString(s.techTools) || prev.techTools,
                    teamLocation: s.teamLocation || prev.teamLocation,
                    additionalExpenses: parseToString(s.additionalExpenses) || prev.additionalExpenses,
                }));
                addToast('AI suggestions applied!', 'success');
            }
        } catch (err) {
            addToast('Failed to get suggestions: ' + err.message, 'error');
        } finally {
            setSuggesting(false);
        }
    };

    const handleGenerate = async () => {
        if (!form.projectName || !form.description) {
            addToast('Please fill in Project Name and Description', 'error');
            return;
        }

        setLoading(true);
        setOutput('');

        try {
            const result = await generateDocument(
                'budget',
                form,
                selectedPRD?.content || null,
                selectedSRS?.content || null
            );
            setOutput(result.document);
            setMeta(result.meta);

            addDocument({
                id: Date.now().toString(),
                type: 'budget',
                title: `Budget — ${form.projectName}`,
                content: result.document,
                inputData: form,
                meta: result.meta,
                createdAt: new Date().toISOString(),
            });

            addToast('Budget Plan generated successfully!', 'success');
        } catch (err) {
            addToast(`Error: ${err.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleExportPDF = () => {
        exportToPDF('document-preview', `Budget_${form.projectName || 'Document'}`);
        addToast('PDF exported!', 'success');
    };

    const handleRevision = async (comment) => {
        setRevising(true);
        try {
            const result = await reviseDocument('budget', output, comment);
            setOutput(result.document);
            setMeta(result.meta);
            addToast('Document revised successfully!', 'success');
        } catch (err) {
            addToast(`Revision error: ${err.message}`, 'error');
        } finally {
            setRevising(false);
        }
    };

    const handleReset = () => {
        setForm(initialForm);
        setOutput('');
        setMeta(null);
        setSelectedPRD(null);
        setSelectedSRS(null);

    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 className="page-title">Budget Plan Generator</h1>
                    <p className="page-subtitle">AI-powered project budget estimation</p>
                </div>
                {output && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" onClick={handleReset}><RotateCcw size={14} /> New</button>
                        <button className="btn btn-primary" onClick={handleExportPDF}><Download size={14} /> Export PDF</button>
                    </div>
                )}
            </div>

            <div className="generator-layout">
                <div className="generator-form">
                    <div className="card">
                        {/* Document References */}
                        {(prdDocs.length > 0 || srsDocs.length > 0) && (
                            <div className="reference-selector">
                                <div className="reference-selector-title">
                                    <Link2 size={14} /> Reference Documents (PRD & SRS)
                                </div>

                                {prdDocs.length > 0 && (
                                    <>
                                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', marginTop: '8px' }}>PRD Documents</div>
                                        <div className="reference-list">
                                            {prdDocs.map((doc) => (
                                                <label key={doc.id} className={`reference-item ${selectedPRD?.id === doc.id ? 'selected' : ''}`}
                                                    onClick={() => setSelectedPRD(selectedPRD?.id === doc.id ? null : doc)}>
                                                    <input type="checkbox" checked={selectedPRD?.id === doc.id} readOnly />
                                                    {doc.title}
                                                </label>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {srsDocs.length > 0 && (
                                    <>
                                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', marginTop: '8px' }}>SRS Documents</div>
                                        <div className="reference-list">
                                            {srsDocs.map((doc) => (
                                                <label key={doc.id} className={`reference-item ${selectedSRS?.id === doc.id ? 'selected' : ''}`}
                                                    onClick={() => setSelectedSRS(selectedSRS?.id === doc.id ? null : doc)}>
                                                    <input type="checkbox" checked={selectedSRS?.id === doc.id} readOnly />
                                                    {doc.title}
                                                </label>
                                            ))}
                                        </div>
                                    </>
                                )}

                                <button
                                    className="btn btn-sm btn-secondary"
                                    style={{ marginTop: '10px', width: '100%' }}
                                    onClick={handleApplySuggestions}
                                    disabled={suggesting || (!selectedPRD && !selectedSRS)}
                                >
                                    {suggesting ? (<><Loader size={12} className="spinner" /> Getting suggestions...</>) : (<><Sparkles size={12} /> Apply AI Suggestions</>)}
                                </button>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Project Name *</label>
                            <input className="form-input" name="projectName" value={form.projectName} onChange={handleChange} placeholder="e.g. E-Commerce Platform" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Project Description *</label>
                            <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Brief project overview..." rows={3} />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Project Tier (Complexity)</label>
                                <select className="form-select" name="projectTier" value={form.projectTier} onChange={handleChange}>
                                    <option value="MVP / Prototype">MVP / Prototype (Core feature focus)</option>
                                    <option value="SME / Scale-up">SME / Scale-up (Standard features)</option>
                                    <option value="Enterprise Grade">Enterprise Grade (High scale, compliance)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Max Budget (Hard Constraint)</label>
                                <input className="form-input" name="maxBudget" value={form.maxBudget} onChange={handleChange} placeholder="e.g. 50,000" />
                            </div>
                        </div>

                        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Duration (months)</label>
                                <input className="form-input" name="duration" type="number" value={form.duration} onChange={handleChange} placeholder="e.g. 6" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Currency</label>
                                <select className="form-select" name="currency" value={form.currency} onChange={handleChange}>
                                    <option value="USD ($)">USD ($)</option>
                                    <option value="EUR (€)">EUR (€)</option>
                                    <option value="IDR (Rp)">IDR (Rp)</option>
                                    <option value="GBP (£)">GBP (£)</option>
                                    <option value="AUD ($)">AUD ($)</option>
                                    <option value="SGD ($)">SGD ($)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Team Location</label>
                                <select className="form-select" name="teamLocation" value={form.teamLocation} onChange={handleChange}>
                                    <option>Southeast Asia (Remote)</option>
                                    <option>Indonesia (Local)</option>
                                    <option>US / North America</option>
                                    <option>Europe</option>
                                    <option>India</option>
                                    <option>Mixed / Global</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Team Composition</label>
                            <textarea className="form-textarea" name="teamComposition" value={form.teamComposition} onChange={handleChange}
                                placeholder="e.g. 1 Project Manager, 2 Frontend Devs, 1 Backend Dev, 1 UI/UX Designer, 1 QA" rows={3} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Tech Stack & Tools</label>
                            <input className="form-input" name="techTools" value={form.techTools} onChange={handleChange} placeholder="e.g. React, Node.js, AWS, Figma" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Additional Expenses</label>
                            <textarea className="form-textarea" name="additionalExpenses" value={form.additionalExpenses} onChange={handleChange}
                                placeholder="e.g. Marketing budget, third-party API costs..." rows={2} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Additional Notes</label>
                            <textarea className="form-textarea" name="additionalNotes" value={form.additionalNotes} onChange={handleChange} placeholder="Any extra context..." rows={2} />
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={loading} style={{ width: '100%' }}>
                            {loading ? (<><span className="spinner" /> Generating...</>) : (<><Sparkles size={16} /> Generate Budget Plan</>)}
                        </button>
                    </div>
                </div>

                <div className="generator-output card">
                    {loading ? (
                        <div className="generating-indicator">
                            <div className="spinner spinner-lg" />
                            <p className="generating-text">AI is generating your Budget Plan...</p>
                            <div className="generating-dots"><span /><span /><span /></div>
                        </div>
                    ) : output ? (
                        <>
                            {meta && (
                                <div style={{ padding: '12px 32px 0', display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                    <span>Provider: {meta.provider}</span>
                                    <span>Model: {meta.model}</span>
                                    {selectedPRD && <span>📎 PRD</span>}
                                    {selectedSRS && <span>📎 SRS</span>}
                                </div>
                            )}
                            <DocumentPreview content={output} onRevise={handleRevision} revising={revising} />
                        </>
                    ) : (
                        <div className="output-placeholder">
                            <DollarSign size={48} />
                            <h3>Budget Plan Preview</h3>
                            <p>Fill in the form and generate. Optionally reference PRD & SRS for smarter estimates.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
