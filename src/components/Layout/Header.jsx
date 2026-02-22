import { useLocation } from 'react-router-dom';

export default function Header({ pageConfig }) {
    const location = useLocation();
    const config = pageConfig[location.pathname] || {
        title: 'ProDocs AI',
        subtitle: '',
    };

    return (
        <header className="header">
            <div className="header-title">
                <h2>{config.title}</h2>
                <span>{config.subtitle}</span>
            </div>
            <div className="header-actions">
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-emerald)', display: 'inline-block' }}></span>
                    AI Engine Active
                </div>
            </div>
        </header>
    );
}
