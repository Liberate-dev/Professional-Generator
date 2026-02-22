import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    FileText,
    Code2,
    DollarSign,
    Receipt,
    Clock,
    Sparkles,
} from 'lucide-react';
import ApiQuotaBadge from '../ApiQuotaBadge';

const navItems = [
    { section: 'Main' },
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { section: 'Generators' },
    { path: '/prd', icon: FileText, label: 'PRD Generator' },
    { path: '/srs', icon: Code2, label: 'SRS Generator' },
    { path: '/budget', icon: DollarSign, label: 'Budget Plan' },
    { path: '/invoice', icon: Receipt, label: 'Invoice' },
    { section: 'Documents' },
    { path: '/history', icon: Clock, label: 'History' },
];

export default function Sidebar() {
    const location = useLocation();

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Sparkles size={18} />
                    </div>
                    <div className="sidebar-logo-text">
                        <h1>ProDocs AI</h1>
                        <span>Document Generator</span>
                    </div>
                </div>
            </div>

            <nav className="sidebar-nav">
                {navItems.map((item, i) => {
                    if (item.section) {
                        return (
                            <div key={i} className="sidebar-section">
                                <div className="sidebar-section-title">{item.section}</div>
                            </div>
                        );
                    }

                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                            end={item.path === '/'}
                        >
                            <Icon size={18} />
                            {item.label}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                <ApiQuotaBadge />
                <p className="sidebar-footer-text" style={{ marginTop: '12px' }}>
                    Powered by AI — Multi-Provider Engine
                </p>
            </div>
        </aside>
    );
}
