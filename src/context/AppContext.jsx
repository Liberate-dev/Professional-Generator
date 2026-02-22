import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

const STORAGE_KEY = 'prodocs_history';

function loadHistory() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveHistory(docs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}

export function AppProvider({ children }) {
    const [documents, setDocuments] = useState(loadHistory);
    const [toasts, setToasts] = useState([]);

    const addDocument = useCallback((doc) => {
        setDocuments((prev) => {
            const updated = [doc, ...prev];
            saveHistory(updated);
            return updated;
        });
    }, []);

    const deleteDocument = useCallback((id) => {
        setDocuments((prev) => {
            const updated = prev.filter((d) => d.id !== id);
            saveHistory(updated);
            return updated;
        });
    }, []);

    const clearHistory = useCallback(() => {
        setDocuments([]);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    const updateDocument = useCallback((id, updates) => {
        setDocuments((prev) => {
            const updated = prev.map((d) => (d.id === id ? { ...d, ...updates } : d));
            saveHistory(updated);
            return updated;
        });
    }, []);

    const getDocumentsByType = useCallback(
        (type) => documents.filter((d) => d.type === type),
        [documents]
    );

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    return (
        <AppContext.Provider
            value={{
                documents,
                addDocument,
                deleteDocument,
                updateDocument,
                clearHistory,
                getDocumentsByType,
                toasts,
                addToast,
            }}
        >
            {children}
            {/* Toast Container */}
            <div className="toast-container">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast ${t.type}`}>
                        {t.message}
                    </div>
                ))}
            </div>
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used within AppProvider');
    return ctx;
}
