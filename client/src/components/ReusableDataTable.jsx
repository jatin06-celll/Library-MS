import './ReusableDataTable.css';

// reusable table component - saare pages mein data dikhane ke liye ek hi table use hota hai
export default function ReusableDataTable({ columns, data, emptyMessage = 'No data found', renderRow }) {
    return (
        <div className="data-table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((col, i) => (
                            <th key={i}>{col}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.length > 0 ? (
                        data.map((item, idx) => renderRow(item, idx))
                    ) : (
                        <tr>
                            <td colSpan={columns.length} className="data-table__empty">
                                {emptyMessage}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
