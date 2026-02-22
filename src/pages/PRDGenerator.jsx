import { useState } from 'react';
import { FileText, Sparkles, Download, RotateCcw, MonitorPlay } from 'lucide-react';
import { generateDocument, reviseDocument, exportPPTX } from '../services/apiService';
import { exportToPDF } from '../services/pdfService';
import { useApp } from '../context/AppContext';
import DocumentPreview from '../components/DocumentPreview/DocumentPreview';

const initialForm = {
    productName: '',
    description: '',
    targetUsers: '',
    problemStatement: '',
    keyFeatures: '',
    platform: 'Web Application',
    projectTier: 'SME / Scale-up',
    additionalNotes: '',
};

export default function PRDGenerator() {
    const [form, setForm] = useState(initialForm);
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [revising, setRevising] = useState(false);
    const [loadingPPTX, setLoadingPPTX] = useState(false);
    const [meta, setMeta] = useState(null);
    const { addDocument, addToast } = useApp();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleGenerate = async () => {
        if (!form.productName || !form.description) {
            addToast('Please fill in Product Name and Description', 'error');
            return;
        }

        setLoading(true);
        setOutput('');

        try {
            const result = await generateDocument('prd', form);
            setOutput(result.document);
            setMeta(result.meta);

            addDocument({
                id: Date.now().toString(),
                type: 'prd',
                title: `PRD — ${form.productName}`,
                content: result.document,
                inputData: form,
                meta: result.meta,
                createdAt: new Date().toISOString(),
            });

            addToast('PRD generated successfully!', 'success');
        } catch (err) {
            addToast(`Error: ${err.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRevision = async (comment) => {
        setRevising(true);
        try {
            const result = await reviseDocument('prd', output, comment);
            setOutput(result.document);
            setMeta(result.meta);
            addToast('Document revised successfully!', 'success');
        } catch (err) {
            addToast(`Revision error: ${err.message}`, 'error');
        } finally {
            setRevising(false);
        }
    };

    const handleExportPDF = () => {
        exportToPDF('document-preview', `PRD_${form.productName || 'Document'}`);
        addToast('PDF exported!', 'success');
    };

    const handleExportPPTX = async () => {
        if (!output) return;
        setLoadingPPTX(true);
        addToast('Designing Presentation slides. Please wait...', 'info');
        try {
            const blob = await exportPPTX(output);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `PitchDeck_${form.productName || 'PRD'}.pptx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            addToast('Presentation exported successfully!', 'success');
        } catch (err) {
            addToast(`Error: ${err.message}`, 'error');
        } finally {
            setLoadingPPTX(false);
        }
    };

    const handleReset = () => {
        setForm(initialForm);
        setOutput('');
        setMeta(null);

    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 className="page-title">PRD Generator</h1>
                    <p className="page-subtitle">
                        Generate a comprehensive Product Requirements Document
                    </p>
                </div>
                {output && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" onClick={handleReset}>
                            <RotateCcw size={14} /> New
                        </button>
                        <button className="btn btn-primary" onClick={handleExportPDF} style={{ background: '#0ea5e9', borderColor: '#0ea5e9' }}>
                            <Download size={14} /> Export PDF
                        </button>
                        <button className="btn btn-primary" onClick={handleExportPPTX} disabled={loadingPPTX} style={{ background: '#f59e0b', borderColor: '#f59e0b', color: 'black' }}>
                            {loadingPPTX ? <span className="spinner" style={{ width: '14px', height: '14px', borderTopColor: 'black' }} /> : <MonitorPlay size={14} />}
                            {loadingPPTX ? ' Building...' : ' Export PPTX'}
                        </button>
                    </div>
                )}
            </div>

            <div className="generator-layout">
                {/* Form */}
                <div className="generator-form">
                    <div className="card">
                        <div className="form-group">
                            <label className="form-label">Product Name *</label>
                            <input
                                className="form-input"
                                name="productName"
                                value={form.productName}
                                onChange={handleChange}
                                placeholder="e.g. TaskFlow Pro"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Product Description *</label>
                            <textarea
                                className="form-textarea"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Brief description of the product..."
                                rows={3}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Project Tier (Complexity Scale)</label>
                            <select
                                className="form-select"
                                name="projectTier"
                                value={form.projectTier}
                                onChange={handleChange}
                            >
                                <option value="MVP / Prototype">MVP / Prototype (Core feature focus)</option>
                                <option value="SME / Scale-up">SME / Scale-up (Standard features)</option>
                                <option value="Enterprise Grade">Enterprise Grade (High scale, compliance)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Target Users / Audience</label>
                            <input
                                className="form-input"
                                name="targetUsers"
                                value={form.targetUsers}
                                onChange={handleChange}
                                placeholder="e.g. Project managers, software teams"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Problem Statement</label>
                            <textarea
                                className="form-textarea"
                                name="problemStatement"
                                value={form.problemStatement}
                                onChange={handleChange}
                                placeholder="What problem does this product solve?"
                                rows={3}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Key Features</label>
                            <textarea
                                className="form-textarea"
                                name="keyFeatures"
                                value={form.keyFeatures}
                                onChange={handleChange}
                                placeholder="List the main features (one per line)..."
                                rows={4}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Platform</label>
                            <select
                                className="form-select"
                                name="platform"
                                value={form.platform}
                                onChange={handleChange}
                            >
                                <option>Web Application</option>
                                <option>Mobile App (iOS & Android)</option>
                                <option>Desktop Application</option>
                                <option>Cross-Platform (Web + Mobile)</option>
                                <option>API / Backend Service</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Additional Notes</label>
                            <textarea
                                className="form-textarea"
                                name="additionalNotes"
                                value={form.additionalNotes}
                                onChange={handleChange}
                                placeholder="Any additional context..."
                                rows={2}
                            />
                        </div>

                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleGenerate}
                            disabled={loading}
                            style={{ width: '100%' }}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" /> Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={16} /> Generate PRD
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Output */}
                <div className="generator-output card">
                    {loading ? (
                        <div className="generating-indicator">
                            <div className="spinner spinner-lg" />
                            <p className="generating-text">AI is generating your PRD...</p>
                            <div className="generating-dots">
                                <span /><span /><span />
                            </div>
                        </div>
                    ) : output ? (
                        <>
                            {meta && (
                                <div style={{ padding: '12px 32px 0', display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                    <span>Provider: {meta.provider}</span>
                                    <span>Model: {meta.model}</span>
                                </div>
                            )}
                            <DocumentPreview content={output} onRevise={handleRevision} revising={revising} />
                        </>
                    ) : (
                        <div className="output-placeholder">
                            <FileText size={48} />
                            <h3>PRD Preview</h3>
                            <p>Fill in the form and click "Generate PRD" to create your document.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
