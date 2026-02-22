import { useState } from 'react';
import { Clock, FileText, Code2, DollarSign, Receipt, Trash2, Eye, Download, X, Search, CheckCircle, MonitorPlay } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToPDF } from '../services/pdfService';
import { exportPPTX } from '../services/apiService';
import DocumentPreview from '../components/DocumentPreview/DocumentPreview';

const typeIcons = {
    prd: FileText,
    srs: Code2,
    budget: DollarSign,
    invoice: Receipt,
};

const typeLabels = {
    prd: 'PRD',
    srs: 'SRS',
    budget: 'Budget',
    invoice: 'Invoice',
};

export default function History() {
    const { documents, deleteDocument, clearHistory, addToast, updateDocument } = useApp();
    const [filter, setFilter] = useState('all');
    const [viewDoc, setViewDoc] = useState(null);
    const [search, setSearch] = useState('');
    const [loadingPPTX, setLoadingPPTX] = useState(false);

    const filtered = documents
        .filter((d) => filter === 'all' || d.type === filter)
        .filter((d) => d.title.toLowerCase().includes(search.toLowerCase()));

    const handleExportPDF = (doc) => {
        // We set the view document first so the DOM is rendered before html2canvas runs
        setViewDoc(doc);
        setTimeout(() => {
            exportToPDF('document-preview', doc.title.replace(/\s/g, '_'));
            addToast('PDF exported!', 'success');
        }, 500); // Increased timeout slightly to ensure styling and dom updates are caught
    };

    const handleMarkAsPaid = (doc) => {
        updateDocument(doc.id, { isPaid: true });
        // Update the current viewDoc if it's the one we are looking at
        if (viewDoc && viewDoc.id === doc.id) {
            setViewDoc({ ...viewDoc, isPaid: true });
        }
        addToast('Invoice marked as paid!', 'success');
    };

    const handleExportPPTX = async (doc) => {
        if (!doc || !doc.content) return;
        setLoadingPPTX(true);
        addToast('Designing Presentation slides. Please wait...', 'info');
        try {
            const blob = await exportPPTX(doc.content);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `PitchDeck_${doc.title.replace(/\s/g, '_')}.pptx`;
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

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 className="page-title">Document History</h1>
                    <p className="page-subtitle">{documents.length} documents generated</p>
                </div>
                {documents.length > 0 && (
                    <button className="btn btn-danger btn-sm" onClick={() => {
                        if (confirm('Delete all documents?')) {
                            clearHistory();
                            addToast('History cleared', 'info');
                        }
                    }}>
                        <Trash2 size={12} /> Clear All
                    </button>
                )}
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                {['all', 'prd', 'srs', 'budget', 'invoice'].map((f) => (
                    <button
                        key={f}
                        className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setFilter(f)}
                    >
                        {f === 'all' ? 'All' : typeLabels[f]}
                    </button>
                ))}

                <div style={{ marginLeft: 'auto', position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        className="form-input"
                        style={{ paddingLeft: '32px', width: '200px', padding: '6px 10px 6px 32px' }}
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="card empty-state">
                    <Clock size={56} />
                    <h3>No documents yet</h3>
                    <p>Generated documents will appear here</p>
                </div>
            ) : (
                <div className="history-list">
                    {filtered.map((doc) => {
                        const Icon = typeIcons[doc.type] || FileText;
                        return (
                            <div key={doc.id} className="card card-interactive history-item">
                                <div className={`card-icon ${doc.type === 'prd' ? 'blue' : doc.type === 'srs' ? 'purple' : doc.type === 'budget' ? 'emerald' : 'amber'}`}>
                                    <Icon size={20} />
                                </div>
                                <div className="history-item-info">
                                    <div className="history-item-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {doc.title}
                                        {doc.isPaid && <span style={{ fontSize: '10px', background: 'var(--accent-emerald)', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>PAID</span>}
                                    </div>
                                    <div className="history-item-meta">
                                        <span className={`doc-type-badge ${doc.type}`}>{typeLabels[doc.type]}</span>
                                        <span>{new Date(doc.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                        {doc.meta && <span>{doc.meta.provider}</span>}
                                    </div>
                                </div>
                                <div className="history-item-actions">
                                    <button className="btn btn-ghost" title="View" onClick={() => setViewDoc(doc)}>
                                        <Eye size={16} />
                                    </button>
                                    <button className="btn btn-ghost" title="Export PDF" onClick={() => handleExportPDF(doc)}>
                                        <Download size={16} />
                                    </button>
                                    <button className="btn btn-ghost" title="Delete" onClick={() => {
                                        deleteDocument(doc.id);
                                        addToast('Document deleted', 'info');
                                    }}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* View Modal */}
            {viewDoc && (
                <div className="modal-overlay" onClick={() => setViewDoc(null)}>
                    <div className="modal" style={{ maxWidth: '900px' }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{viewDoc.title}</h3>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                {viewDoc.type === 'invoice' && !viewDoc.isPaid && (
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleMarkAsPaid(viewDoc)} style={{ color: 'var(--accent-emerald)', borderColor: 'var(--accent-emerald)' }}>
                                        <CheckCircle size={12} /> Mark as Paid
                                    </button>
                                )}
                                {viewDoc.type === 'prd' && (
                                    <button className="btn btn-primary btn-sm" onClick={() => handleExportPPTX(viewDoc)} disabled={loadingPPTX} style={{ background: '#f59e0b', borderColor: '#f59e0b', color: 'black' }}>
                                        {loadingPPTX ? <span className="spinner" style={{ width: '12px', height: '12px', borderTopColor: 'black' }} /> : <MonitorPlay size={12} />} Export PPTX
                                    </button>
                                )}
                                <button className="btn btn-primary btn-sm" onClick={() => handleExportPDF(viewDoc)} style={{ background: '#0ea5e9', borderColor: '#0ea5e9' }}>
                                    <Download size={12} /> Export PDF
                                </button>
                                <button className="btn btn-ghost" onClick={() => setViewDoc(null)}>
                                    <X size={18} />
                                </button>
                            </div>
                        </div>
                        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                            <DocumentPreview content={viewDoc.content} isPaid={viewDoc.isPaid} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
