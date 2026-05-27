import { useState } from 'react';
import './NavigationSidebar.css';

const navItems = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'books', icon: '📖', label: 'Books' },
    { key: 'members', icon: '👥', label: 'Members' },
    { key: 'transactions', icon: '🔄', label: 'Transactions' },
    { key: 'authors', icon: '✍️', label: 'Authors' },
    { key: 'categories', icon: '📁', label: 'Categories' },
    { key: 'publishers', icon: '🏢', label: 'Publishers' },
    { key: 'fines', icon: '💰', label: 'Fines' },
];

export default function NavigationSidebar({ activeSection, onNavigate }) {
    const [hoveredItem, setHoveredItem] = useState(null);

    return (
        <aside className="nav-sidebar">
            <div className="nav-sidebar__brand">
                <span className="nav-sidebar__logo">📚</span>
                <span className="nav-sidebar__title">LMS</span>
            </div>
            <nav className="nav-sidebar__menu">
                {navItems.map(item => (
                    <button
                        key={item.key}
                        className={`nav-sidebar__item ${activeSection === item.key ? 'active' : ''}`}
                        onClick={() => onNavigate(item.key)}
                        onMouseEnter={() => setHoveredItem(item.key)}
                        onMouseLeave={() => setHoveredItem(null)}
                    >
                        <span className="nav-sidebar__icon">{item.icon}</span>
                        <span className="nav-sidebar__label">{item.label}</span>
                        {activeSection === item.key && <span className="nav-sidebar__active-dot" />}
                    </button>
                ))}
            </nav>
            <div className="nav-sidebar__footer">
                <div className="nav-sidebar__footer-text">Library Manager</div>
                <div className="nav-sidebar__version">v2.0</div>
            </div>
        </aside>
    );
}
