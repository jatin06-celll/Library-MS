import { useState } from 'react';
import NavigationSidebar from './components/NavigationSidebar';
import DashboardOverview from './pages/DashboardOverview';
import BookManagement from './pages/BookManagement';
import MemberDirectory from './pages/MemberDirectory';
import TransactionTracker from './pages/TransactionTracker';
import AuthorRegistry from './pages/AuthorRegistry';
import CategoryOrganizer from './pages/CategoryOrganizer';
import PublisherDirectory from './pages/PublisherDirectory';
import FineManager from './pages/FineManager';
import AiAssistant from './pages/AiAssistant';

// main App component - sidebar se page switch hota hai
export default function App() {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // konsa page render karna hai woh yahan decide hota hai
    function renderPage() {
        switch (activeSection) {
            case 'dashboard': return <DashboardOverview />;
            case 'books': return <BookManagement />;
            case 'members': return <MemberDirectory />;
            case 'transactions': return <TransactionTracker />;
            case 'authors': return <AuthorRegistry />;
            case 'categories': return <CategoryOrganizer />;
            case 'publishers': return <PublisherDirectory />;
            case 'fines': return <FineManager />;
            case 'ai': return <AiAssistant />;
            default: return <DashboardOverview />;
        }
    }

    return (
        <div className={`app-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <NavigationSidebar 
                activeSection={activeSection} 
                onNavigate={setActiveSection} 
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            
            <main className="main-content">
                <header className="app-header">
                    <button 
                        className="menu-toggle-btn" 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        aria-label="Toggle Sidebar"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </button>
                    {/* Could add breadcrumbs or title here if desired */}
                </header>

                <div className="page-content">
                    {renderPage()}
                </div>

                <button 
                    className={`floating-ai-btn ${activeSection === 'ai' ? 'active' : ''}`}
                    onClick={() => setActiveSection('ai')}
                    title="AI Assistant"
                >
                    <span className="ai-icon">✨</span>
                    <span className="ai-tooltip">Ask AI</span>
                </button>
            </main>
        </div>
    );
}
