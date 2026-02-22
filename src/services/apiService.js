const API_BASE = '/api';

export async function generateDocument(type, data, prdContext = null, srsContext = null) {
    const response = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data, prdContext, srsContext }),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(err.error || err.details || 'Generation failed');
    }

    return response.json();
}

export async function reviseDocument(type, document, comments) {
    const response = await fetch(`${API_BASE}/revise`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, document, comments }),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(err.error || err.details || 'Revision failed');
    }

    return response.json();
}

export async function getSuggestions(type, context) {
    const response = await fetch(`${API_BASE}/suggest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, context }),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(err.error || err.details || 'Suggestion failed');
    }

    return response.json();
}

export async function exportPPTX(content) {
    const response = await fetch(`${API_BASE}/export/pptx`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
    });

    if (!response.ok) {
        let errorMsg = 'PPTX Generation failed';
        try {
            const err = await response.json();
            errorMsg = err.error || err.details || errorMsg;
        } catch (e) {
            // Error not JSON
        }
        throw new Error(errorMsg);
    }

    return response.blob();
}
