import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './pages/Dashboard';
import PRDGenerator from './pages/PRDGenerator';
import SRSGenerator from './pages/SRSGenerator';
import BudgetGenerator from './pages/BudgetGenerator';
import InvoiceGenerator from './pages/InvoiceGenerator';
import History from './pages/History';

const pageConfig = {
    '/': { title: 'Dashboard', subtitle: 'Overview & quick access' },
    '/prd': { title: 'PRD Generator', subtitle: 'Product Requirements Document' },
    '/srs': { title: 'SRS Generator', subtitle: 'Software Requirements Specification' },
    '/budget': { title: 'Budget Plan', subtitle: 'Project Budget Planning' },
    '/invoice': { title: 'Invoice', subtitle: 'Professional Invoice Generator' },
    '/history': { title: 'History', subtitle: 'Generated documents' },
};

export default function App() {
    return (
        <AppProvider>
            <BrowserRouter>
                <div className="app-layout">
                    <Sidebar />
                    <main className="main-content">
                        <Header pageConfig={pageConfig} />
                        <div className="page-content">
                            <Routes>
                                <Route path="/" element={<Dashboard />} />
                                <Route path="/prd" element={<PRDGenerator />} />
                                <Route path="/srs" element={<SRSGenerator />} />
                                <Route path="/budget" element={<BudgetGenerator />} />
                                <Route path="/invoice" element={<InvoiceGenerator />} />
                                <Route path="/history" element={<History />} />
                            </Routes>
                        </div>
                    </main>
                </div>
            </BrowserRouter>
        </AppProvider>
    );
}
