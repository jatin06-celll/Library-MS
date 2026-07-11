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
        <>
            <NavigationSidebar activeSection={activeSection} onNavigate={setActiveSection} />
            <main className="main-content">
                {renderPage()}
            </main>
        </>
    );
}
