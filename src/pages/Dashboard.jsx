import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
    FileText,
    Code2,
    DollarSign,
    Receipt,
    ArrowRight,
    Sparkles,
    Zap,
    Shield,
} from 'lucide-react';

const generators = [
    {
        path: '/prd',
        icon: FileText,
        color: 'blue',
        title: 'PRD Generator',
        desc: 'Generate comprehensive Product Requirements Documents with AI-powered analysis.',
    },
    {
        path: '/srs',
        icon: Code2,
        color: 'purple',
        title: 'SRS Generator',
        desc: 'Create IEEE 830 standard SRS documents. Can auto-reference PRD for context.',
    },
    {
        path: '/budget',
        icon: DollarSign,
        color: 'emerald',
        title: 'Budget Plan',
        desc: 'AI-generated budget plans with industry-standard cost estimates.',
    },
    {
        path: '/invoice',
        icon: Receipt,
        color: 'amber',
        title: 'Invoice Generator',
        desc: 'Professional invoices with auto-calculated totals and payment terms.',
    },
];

const features = [
    {
        icon: Sparkles,
        title: 'Multi-Provider AI',
        desc: 'Gemini, Cerebras & OpenRouter with smart routing',
    },
    {
        icon: Zap,
        title: 'Lightning Fast',
        desc: 'Cerebras for suggestions, Gemini for generation',
    },
    {
        icon: Shield,
        title: 'Auto Fallback',
        desc: 'If one model fails, automatically switches',
    },
];

export default function Dashboard() {
    const navigate = useNavigate();
    const { documents } = useApp();

    const stats = {
        total: documents.length,
        prd: documents.filter((d) => d.type === 'prd').length,
        srs: documents.filter((d) => d.type === 'srs').length,
        budget: documents.filter((d) => d.type === 'budget').length,
        invoice: documents.filter((d) => d.type === 'invoice').length,
    };

    return (
        <div>
            <div style={{ marginBottom: '32px' }}>
                <h1 className="page-title">Welcome to ProDocs AI</h1>
                <p className="page-subtitle">
                    AI-powered professional document generation system
                </p>
            </div>

            {/* Stats */}
            <div className="dashboard-stats">
                {[
                    { label: 'Total Documents', value: stats.total },
                    { label: 'PRDs', value: stats.prd },
                    { label: 'SRS Docs', value: stats.srs },
                    { label: 'Budgets & Invoices', value: stats.budget + stats.invoice },
                ].map((s, i) => (
                    <div key={i} className="card stat-card">
                        <div className="stat-value">{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Features */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '16px',
                    marginBottom: '32px',
                }}
            >
                {features.map((f, i) => {
                    const Icon = f.icon;
                    return (
                        <div key={i} className="card" style={{ textAlign: 'center', padding: '20px' }}>
                            <Icon
                                size={24}
                                style={{ color: 'var(--accent-primary)', marginBottom: '8px' }}
                            />
                            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
                                {f.title}
                            </h3>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{f.desc}</p>
                        </div>
                    );
                })}
            </div>

            {/* Generator Cards */}
            <h2
                style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '16px',
                }}
            >
                Document Generators
            </h2>
            <div className="dashboard-grid">
                {generators.map((gen) => {
                    const Icon = gen.icon;
                    return (
                        <div
                            key={gen.path}
                            className="card card-interactive dashboard-card"
                            onClick={() => navigate(gen.path)}
                        >
                            <div className="card-header">
                                <div className={`card-icon ${gen.color}`}>
                                    <Icon size={22} />
                                </div>
                                <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
                            </div>
                            <h3 className="dashboard-card-title">{gen.title}</h3>
                            <p className="dashboard-card-desc">{gen.desc}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
