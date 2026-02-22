import { useState } from 'react';
import { Code2, Sparkles, Download, RotateCcw, Link2, Loader } from 'lucide-react';
import { generateDocument, getSuggestions, reviseDocument } from '../services/apiService';
import { exportToPDF } from '../services/pdfService';
import { useApp } from '../context/AppContext';
import DocumentPreview from '../components/DocumentPreview/DocumentPreview';

const initialForm = {
    systemName: '',
    description: '',
    appType: 'Web Application',
    techStack: '',
    userRoles: '',
    functionalRequirements: '',
    nonFunctionalRequirements: '',
    additionalNotes: '',
};

export default function SRSGenerator() {
    const [form, setForm] = useState(initialForm);
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggesting, setSuggesting] = useState(false);
    const [revising, setRevising] = useState(false);
    const [selectedPRD, setSelectedPRD] = useState(null);
    const [meta, setMeta] = useState(null);
    const { documents, addDocument, addToast, getDocumentsByType } = useApp();

    const prdDocs = getDocumentsByType('prd');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSelectPRD = async (prd) => {
        if (selectedPRD?.id === prd.id) {
            setSelectedPRD(null);
            return;
        }

        setSelectedPRD(prd);
        setSuggesting(true);

        try {
            const result = await getSuggestions('srs', { prd: prd.content });
            if (result.suggestions && typeof result.suggestions === 'object' && !result.suggestions.raw) {
                const s = result.suggestions;
                setForm((prev) => ({
                    ...prev,
                    systemName: s.systemName || prev.systemName,
                    description: s.description || prev.description,
                    appType: s.appType || prev.appType,
                    techStack: s.techStack || prev.techStack,
                    userRoles: s.userRoles || prev.userRoles,
                    functionalRequirements: s.functionalRequirements || prev.functionalRequirements,
                    nonFunctionalRequirements: s.nonFunctionalRequirements || prev.nonFunctionalRequirements,
                }));
                addToast('AI suggestions applied from PRD!', 'success');
            }
        } catch (err) {
            addToast('Failed to get suggestions: ' + err.message, 'error');
        } finally {
            setSuggesting(false);
        }
    };

    const handleGenerate = async () => {
        if (!form.systemName || !form.description) {
            addToast('Please fill in System Name and Description', 'error');
            return;
        }

        setLoading(true);
        setOutput('');

        try {
            const result = await generateDocument(
                'srs',
                form,
                selectedPRD?.content || null
            );
            setOutput(result.document);
            setMeta(result.meta);

            addDocument({
                id: Date.now().toString(),
                type: 'srs',
                title: `SRS — ${form.systemName}`,
                content: result.document,
                inputData: form,
                meta: result.meta,
                createdAt: new Date().toISOString(),
            });

            addToast('SRS generated successfully!', 'success');
        } catch (err) {
            addToast(`Error: ${err.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleExportPDF = () => {
        exportToPDF('document-preview', `SRS_${form.systemName || 'Document'}`);
        addToast('PDF exported!', 'success');
    };

    const handleRevision = async (comment) => {
        setRevising(true);
        try {
            const result = await reviseDocument('srs', output, comment);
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

    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 className="page-title">SRS Generator</h1>
                    <p className="page-subtitle">
                        Software Requirements Specification (IEEE 830)
                    </p>
                </div>
                {output && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" onClick={handleReset}>
                            <RotateCcw size={14} /> New
                        </button>
                        <button className="btn btn-primary" onClick={handleExportPDF}>
                            <Download size={14} /> Export PDF
                        </button>
                    </div>
                )}
            </div>

            <div className="generator-layout">
                <div className="generator-form">
                    <div className="card">
                        {/* PRD Reference */}
                        {prdDocs.length > 0 && (
                            <div className="reference-selector">
                                <div className="reference-selector-title">
                                    <Link2 size={14} /> Reference a PRD (AI will suggest inputs)
                                </div>
                                <div className="reference-list">
                                    {prdDocs.map((prd) => (
                                        <label
                                            key={prd.id}
                                            className={`reference-item ${selectedPRD?.id === prd.id ? 'selected' : ''}`}
                                            onClick={() => handleSelectPRD(prd)}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedPRD?.id === prd.id}
                                                readOnly
                                            />
                                            {prd.title}
                                        </label>
                                    ))}
                                </div>
                                {suggesting && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '12px', color: 'var(--accent-primary)' }}>
                                        <Loader size={14} className="spinner" /> Getting AI suggestions...
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">System Name *</label>
                            <input className="form-input" name="systemName" value={form.systemName} onChange={handleChange} placeholder="e.g. TaskFlow Management System" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">System Description *</label>
                            <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Brief description..." rows={3} />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Application Type</label>
                                <select className="form-select" name="appType" value={form.appType} onChange={handleChange}>
                                    <option>Web Application</option>
                                    <option>Mobile Application</option>
                                    <option>Desktop Application</option>
                                    <option>REST API</option>
                                    <option>Microservices</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Tech Stack</label>
                                <input className="form-input" name="techStack" value={form.techStack} onChange={handleChange} placeholder="e.g. React, Node.js, PostgreSQL" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">User Roles</label>
                            <input className="form-input" name="userRoles" value={form.userRoles} onChange={handleChange} placeholder="e.g. Admin, Manager, User" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Functional Requirements</label>
                            <textarea className="form-textarea" name="functionalRequirements" value={form.functionalRequirements} onChange={handleChange} placeholder="List key functional requirements..." rows={4} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Non-Functional Requirements</label>
                            <textarea className="form-textarea" name="nonFunctionalRequirements" value={form.nonFunctionalRequirements} onChange={handleChange} placeholder="Performance, security, scalability..." rows={3} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Additional Notes</label>
                            <textarea className="form-textarea" name="additionalNotes" value={form.additionalNotes} onChange={handleChange} placeholder="Any extra context..." rows={2} />
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={loading} style={{ width: '100%' }}>
                            {loading ? (<><span className="spinner" /> Generating...</>) : (<><Sparkles size={16} /> Generate SRS</>)}
                        </button>
                    </div>
                </div>

                <div className="generator-output card">
                    {loading ? (
                        <div className="generating-indicator">
                            <div className="spinner spinner-lg" />
                            <p className="generating-text">AI is generating your SRS...</p>
                            <div className="generating-dots"><span /><span /><span /></div>
                        </div>
                    ) : output ? (
                        <>
                            {meta && (
                                <div style={{ padding: '12px 32px 0', display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                    <span>Provider: {meta.provider}</span>
                                    <span>Model: {meta.model}</span>
                                    {selectedPRD && <span>📎 Referenced PRD</span>}
                                </div>
                            )}
                            <DocumentPreview content={output} onRevise={handleRevision} revising={revising} />
                        </>
                    ) : (
                        <div className="output-placeholder">
                            <Code2 size={48} />
                            <h3>SRS Preview</h3>
                            <p>Fill in the form and click "Generate SRS". Optionally reference a PRD for AI-powered suggestions.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
