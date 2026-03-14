interface UserDetails {
    user: {
        id: number
        name: string
        salary: number
        role: "Developer"
        isActive: boolean
    }
    onCLick: () => void
}

export default function EmployeeCard({ user, onCLick }: UserDetails) {
    const initials = user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
    const formattedSalary = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(user.salary)

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

                .emp-card {
                    font-family: 'Syne', sans-serif;
                    background: #0a0a0a;
                    border: 1px solid #1e1e1e;
                    border-radius: 20px;
                    padding: 28px;
                    width: 300px;
                    position: relative;
                    overflow: hidden;
                    cursor: pointer;
                    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease, box-shadow 0.3s ease;
                }
                .emp-card::before {
                    content: '';
                    position: absolute;
                    top: -60px;
                    right: -60px;
                    width: 180px;
                    height: 180px;
                    background: radial-gradient(circle, rgba(99,255,180,0.12) 0%, transparent 70%);
                    pointer-events: none;
                    transition: opacity 0.3s ease;
                }
                .emp-card:hover {
                    transform: translateY(-6px) scale(1.01);
                    border-color: #63ffb4;
                    box-shadow: 0 20px 60px rgba(99,255,180,0.1), 0 0 0 1px rgba(99,255,180,0.15);
                }
                .emp-card:hover::before {
                    opacity: 1.5;
                }
                .emp-avatar {
                    width: 56px;
                    height: 56px;
                    border-radius: 16px;
                    background: linear-gradient(135deg, #63ffb4 0%, #00d4aa 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    font-weight: 800;
                    color: #0a0a0a;
                    letter-spacing: -0.5px;
                    margin-bottom: 20px;
                    box-shadow: 0 8px 24px rgba(99,255,180,0.25);
                }
                .emp-id {
                    font-family: 'DM Mono', monospace;
                    font-size: 10px;
                    color: #63ffb4;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    margin-bottom: 6px;
                    opacity: 0.8;
                }
                .emp-name {
                    font-size: 22px;
                    font-weight: 800;
                    color: #f0f0f0;
                    margin-bottom: 4px;
                    letter-spacing: -0.5px;
                    line-height: 1.1;
                }
                .emp-role {
                    font-family: 'DM Mono', monospace;
                    font-size: 11px;
                    color: #555;
                    letter-spacing: 1.5px;
                    text-transform: uppercase;
                    margin-bottom: 24px;
                }
                .emp-divider {
                    height: 1px;
                    background: linear-gradient(90deg, #1e1e1e 0%, #2a2a2a 50%, #1e1e1e 100%);
                    margin-bottom: 20px;
                }
                .emp-stats {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    margin-bottom: 24px;
                }
                .emp-stat-label {
                    font-family: 'DM Mono', monospace;
                    font-size: 9px;
                    color: #444;
                    letter-spacing: 1.5px;
                    text-transform: uppercase;
                    margin-bottom: 4px;
                }
                .emp-salary {
                    font-size: 20px;
                    font-weight: 700;
                    color: #f0f0f0;
                    letter-spacing: -0.5px;
                }
                .emp-status-wrap {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                }
                .emp-status {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: rgba(99,255,180,0.08);
                    border: 1px solid rgba(99,255,180,0.2);
                    border-radius: 20px;
                    padding: 5px 12px;
                }
                .emp-status.inactive {
                    background: rgba(255,80,80,0.08);
                    border-color: rgba(255,80,80,0.2);
                }
                .emp-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: #63ffb4;
                    animation: pulse 2s infinite;
                }
                .emp-dot.inactive {
                    background: #ff5050;
                    animation: none;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(0.8); }
                }
                .emp-status-text {
                    font-family: 'DM Mono', monospace;
                    font-size: 10px;
                    font-weight: 500;
                    color: #63ffb4;
                    letter-spacing: 0.5px;
                }
                .emp-status-text.inactive {
                    color: #ff5050;
                }
                .emp-btn {
                    width: 100%;
                    padding: 14px;
                    background: transparent;
                    border: 1px solid #2a2a2a;
                    border-radius: 12px;
                    color: #666;
                    font-family: 'Syne', sans-serif;
                    font-size: 12px;
                    font-weight: 600;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    cursor: pointer;
                    transition: all 0.25s ease;
                    position: relative;
                    overflow: hidden;
                }
                .emp-btn::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(135deg, rgba(99,255,180,0.08), rgba(0,212,170,0.05));
                    opacity: 0;
                    transition: opacity 0.25s ease;
                }
                .emp-btn:hover {
                    border-color: #63ffb4;
                    color: #63ffb4;
                }
                .emp-btn:hover::before {
                    opacity: 1;
                }
                .emp-btn:active {
                    transform: scale(0.98);
                }
                .emp-corner {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 60px;
                    height: 60px;
                    border-top: 1px solid #1e1e1e;
                    border-right: 1px solid #1e1e1e;
                    border-radius: 0 20px 0 0;
                    pointer-events: none;
                }
            `}</style>

            <div className="emp-card" onClick={onCLick}>
                <div className="emp-corner" />
                <div className="emp-avatar">{initials}</div>
                <div className="emp-id">EMP — {String(user.id).padStart(4, '0')}</div>
                <div className="emp-name">{user.name}</div>
                <div className="emp-role">{user.role}</div>
                <div className="emp-divider" />
                <div className="emp-stats">
                    <div>
                        <div className="emp-stat-label">Monthly CTC</div>
                        <div className="emp-salary">{formattedSalary}</div>
                    </div>
                    <div className="emp-status-wrap">
                        <div className="emp-stat-label">Status</div>
                        <div className={`emp-status ${!user.isActive ? 'inactive' : ''}`}>
                            <div className={`emp-dot ${!user.isActive ? 'inactive' : ''}`} />
                            <span className={`emp-status-text ${!user.isActive ? 'inactive' : ''}`}>
                                {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>
                <button className="emp-btn" onClick={(e) => { e.stopPropagation(); onCLick(); }}>
                    View Profile →
                </button>
            </div>
        </>
    )
}