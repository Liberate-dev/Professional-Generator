import { useState } from 'react';
import { MessageSquare, Send, Loader2, History } from 'lucide-react';

export default function RevisionPanel({ onSubmit, loading, revisionHistory = [] }) {
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        if (!comment.trim() || loading) return;
        onSubmit(comment.trim());
        setComment('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="revision-panel">
            <div className="revision-header">
                <MessageSquare size={16} />
                <span>Revision Comments</span>
                {revisionHistory.length > 0 && (
                    <span className="revision-badge">{revisionHistory.length} revision{revisionHistory.length > 1 ? 's' : ''}</span>
                )}
            </div>

            {revisionHistory.length > 0 && (
                <div className="revision-history">
                    {revisionHistory.map((item, idx) => (
                        <div key={idx} className="revision-history-item">
                            <div className="revision-history-label">
                                <History size={12} />
                                Revision {idx + 1}
                            </div>
                            <div className="revision-history-comment">{item.comment}</div>
                        </div>
                    ))}
                </div>
            )}

            <div className="revision-input-area">
                <textarea
                    className="revision-textarea"
                    placeholder="Describe what changes you'd like the AI to make to this document... (Ctrl+Enter to submit)"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={3}
                    disabled={loading}
                />
                <button
                    className="btn btn-primary revision-submit"
                    onClick={handleSubmit}
                    disabled={!comment.trim() || loading}
                >
                    {loading ? (
                        <>
                            <Loader2 size={14} className="spin" /> Revising...
                        </>
                    ) : (
                        <>
                            <Send size={14} /> Submit Revision
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
