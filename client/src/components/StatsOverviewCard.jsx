import './StatsOverviewCard.css';

const colorMap = {
    blue: 'stat-card--blue',
    green: 'stat-card--green',
    orange: 'stat-card--orange',
    red: 'stat-card--red',
    purple: 'stat-card--purple',
};

export default function StatsOverviewCard({ label, value, icon, color = 'blue' }) {
    return (
        <div className={`stat-card ${colorMap[color] || 'stat-card--blue'}`}>
            <div className="stat-card__icon">{icon}</div>
            <div className="stat-card__info">
                <div className="stat-card__label">{label}</div>
                <div className="stat-card__value">{value}</div>
            </div>
        </div>
    );
}
