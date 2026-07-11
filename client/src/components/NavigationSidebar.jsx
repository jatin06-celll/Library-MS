import { useState } from 'react';
import './NavigationSidebar.css';

// sidebar ke navigation items - yahan se pages switch hote hain
const navItems = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'books', label: 'Books' },
    { key: 'members', label: 'Members' },
    { key: 'transactions', label: 'Transactions' },
    { key: 'authors', label: 'Authors' },
    { key: 'categories', label: 'Categories' },
    { key: 'publishers', label: 'Publishers' },
    { key: 'fines', label: 'Fines' },
    { key: 'ai', label: 'AI Assistant' },
];

// Navigation Sidebar component - left side mein dikhta hai
export default function NavigationSidebar({ activeSection, onNavigate }) {
    const [hoveredItem, setHoveredItem] = useState(null);

    return (
        <aside className="nav-sidebar">
            <div className="nav-sidebar__brand">
                <span className="nav-sidebar__logo">🏛️</span>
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
                <div className="nav-sidebar__footer-text">© 2026 Library Management System.</div>
                <div className="nav-sidebar__footer-text">All rights reserved.</div>
            </div>
        </aside>
    );
}
