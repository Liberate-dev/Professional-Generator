import { useState, useMemo, useCallback } from 'react';
import { marked } from 'marked';
import { MessageSquare, Send, X, Loader2 } from 'lucide-react';

// Configure marked
marked.use({ gfm: true, breaks: true });

/**
 * Strip AI preamble and trailing explanation from generated content.
 * Many AI models add "Okay, here's the..." or trailing "Key improvements:" blocks.
 */
function cleanContent(raw) {
    if (!raw) return '';
    let text = raw;

    // Remove leading preamble (lines before the first markdown heading)
    const firstHeading = text.search(/^#{1,3}\s/m);
    if (firstHeading > 0) {
        text = text.slice(firstHeading);
    }

    // Merge separate "From" and "Bill To" h2 sections into a side-by-side table
    const fromMatch = text.match(/\n##\s+From:?\s*\n([\s\S]*?)(?=\n##\s)/i);
    const billToMatch = text.match(/\n##\s+Bill\s+To:?\s*\n([\s\S]*?)(?=\n##\s)/i);

    if (fromMatch && billToMatch) {
        const fromLines = fromMatch[1].trim().split('\n').filter(l => l.trim());
        const billToLines = billToMatch[1].trim().split('\n').filter(l => l.trim());
        const maxLen = Math.max(fromLines.length, billToLines.length);

        let table = '\n| From | Bill To |\n|------|--------|\n';
        for (let i = 0; i < maxLen; i++) {
            table += `| ${fromLines[i] || ''} | ${billToLines[i] || ''} |\n`;
        }

        // Remove original From and Bill To sections, insert the table
        text = text.replace(/\n##\s+From:?\s*\n[\s\S]*?(?=\n##\s)/i, table);
        text = text.replace(/\n##\s+Bill\s+To:?\s*\n[\s\S]*?(?=\n##\s)/i, '');
    }

    // Remove "Payment Information" / "Payment Instructions" sections entirely
    text = text.replace(/\n##\s+Payment\s+(Information|Instructions?)[^\n]*\n[\s\S]*?(?=\n##\s|\n#\s|$)/gi, '');

    // Remove trailing AI explanation blocks
    const trailingPatterns = [
        /\n---\s*\n*Key improvements[\s\S]*$/i,
        /\nKey improvements[\s\S]*$/i,
        /\nThis improved response[\s\S]*$/i,
        /\n\*\*Key improvements[\s\S]*$/i,
        /\n---\s*\n*\*\*Note[\s\S]*$/i,
    ];
    for (const pattern of trailingPatterns) {
        text = text.replace(pattern, '');
    }

    return text.trim();
}

/**
 * Split markdown content into sections by h2 headings.
 * Each section = { title, markdown, html }
 */
function splitIntoSections(content) {
    if (!content) return [];

    const lines = content.split('\n');
    const sections = [];
    let currentLines = [];
    let currentTitle = null;

    for (const line of lines) {
        const h2Match = line.match(/^##\s+(.+)/);
        if (h2Match) {
            // Push previous section
            if (currentLines.length > 0 || currentTitle) {
                sections.push({
                    title: currentTitle,
                    markdown: currentLines.join('\n'),
                });
            }
            currentTitle = h2Match[1].trim();
            currentLines = [line];
        } else {
            currentLines.push(line);
        }
    }

    // Push last section
    if (currentLines.length > 0 || currentTitle) {
        sections.push({
            title: currentTitle,
            markdown: currentLines.join('\n'),
        });
    }

    return sections;
}

export default function DocumentPreview({ content, onRevise, revising, isPaid }) {
    const [comments, setComments] = useState({});
    const [activeInput, setActiveInput] = useState(null);
    const [inputValue, setInputValue] = useState('');

    const sections = useMemo(() => {
        const cleaned = cleanContent(content);
        if (!cleaned) return [];
        return splitIntoSections(cleaned).map((sec, idx) => {
            let html = '';
            try {
                html = marked.parse(sec.markdown);
            } catch {
                html = `<pre>${sec.markdown}</pre>`;
            }
            return { ...sec, html, id: idx };
        });
    }, [content]);

    const handleAddComment = useCallback((sectionId) => {
        setActiveInput(sectionId);
        setInputValue('');
    }, []);

    const handleSaveComment = useCallback((sectionId, sectionTitle) => {
        if (!inputValue.trim()) return;
        setComments((prev) => ({
            ...prev,
            [sectionId]: { text: inputValue.trim(), sectionTitle },
        }));
        setActiveInput(null);
        setInputValue('');
    }, [inputValue]);

    const handleRemoveComment = useCallback((sectionId) => {
        setComments((prev) => {
            const next = { ...prev };
            delete next[sectionId];
            return next;
        });
    }, []);

    const handleSubmitRevision = useCallback(() => {
        if (!onRevise) return;
        const commentList = Object.values(comments);
        if (commentList.length === 0) return;

        // Format comments with section context
        const formatted = commentList
            .map((c) => `[Section: ${c.sectionTitle || 'General'}] ${c.text}`)
            .join('\n');

        onRevise(formatted);
        setComments({});
    }, [comments, onRevise]);

    const commentCount = Object.keys(comments).length;

    if (!content) return null;

    return (
        <div>
            <div className="document-preview" id="document-preview">
                {isPaid && <div className="paid-stamp">PAID</div>}
                {sections.map((sec) => (
                    <div key={sec.id} className="doc-section">
                        {/* Section content */}
                        <div dangerouslySetInnerHTML={{ __html: sec.html }} />

                        {/* Comment button — only for sections with titles (h2) */}
                        {sec.title && (
                            <div className="section-comment-area">
                                {comments[sec.id] && (
                                    <div className="section-comment-bubble">
                                        <div className="section-comment-text">
                                            <MessageSquare size={12} />
                                            <span>{comments[sec.id].text}</span>
                                        </div>
                                        <button
                                            className="section-comment-remove"
                                            onClick={() => handleRemoveComment(sec.id)}
                                            title="Remove comment"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                )}

                                {activeInput === sec.id ? (
                                    <div className="section-comment-input">
                                        <input
                                            type="text"
                                            className="form-input section-comment-field"
                                            placeholder="Add your comment for this section..."
                                            value={inputValue}
                                            onChange={(e) => setInputValue(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleSaveComment(sec.id, sec.title);
                                                if (e.key === 'Escape') setActiveInput(null);
                                            }}
                                            autoFocus
                                        />
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => handleSaveComment(sec.id, sec.title)}
                                            disabled={!inputValue.trim()}
                                        >
                                            Save
                                        </button>
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => setActiveInput(null)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    !comments[sec.id] && (
                                        <button
                                            className="section-comment-btn"
                                            onClick={() => handleAddComment(sec.id)}
                                            title="Add comment to this section"
                                        >
                                            <MessageSquare size={14} />
                                        </button>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Submit all comments bar */}
            {onRevise && commentCount > 0 && (
                <div className="revision-submit-bar">
                    <span className="revision-submit-count">
                        {commentCount} comment{commentCount > 1 ? 's' : ''} added
                    </span>
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmitRevision}
                        disabled={revising}
                    >
                        {revising ? (
                            <>
                                <Loader2 size={14} className="spin" /> Revising...
                            </>
                        ) : (
                            <>
                                <Send size={14} /> Submit All Comments for Revision
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
