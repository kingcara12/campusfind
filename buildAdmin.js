const fs = require('fs');
const file = 'c:\\Users\\King Jerald Cara\\School Works\\websytems\\FINAL PROJECT\\CAMPUSFIND\\public\\admin.html';
fs.writeFileSync(file, `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard — CampusFind</title>
    <link rel="stylesheet" href="/css/style.css">
    <style>
        .admin-dashboard { padding-top: var(--space-xl); padding-bottom: var(--space-2xl); }
        .dashboard-header { margin-bottom: var(--space-xl); }
        .dashboard-header h1 { font-size: var(--font-size-2xl); color: var(--color-primary); margin-bottom: var(--space-xs); }
        .dashboard-header p { color: var(--text-muted); }
        .summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-md); margin-bottom: var(--space-xl); }
        @media (min-width: 768px) { .summary-grid { grid-template-columns: repeat(4, 1fr); } }
        .summary-card { background: var(--bg-surface); backdrop-filter: blur(var(--glass-blur)); border: 1px solid var(--glass-border); border-radius: var(--radius-xl); padding: var(--space-lg); display: flex; align-items: center; gap: var(--space-md); transition: transform var(--transition-fast), box-shadow var(--transition-fast); }
        .summary-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .summary-icon { width: 56px; height: 56px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; font-size: var(--font-size-2xl); flex-shrink: 0; }
        .summary-icon.lost { background: #FEE2E2; color: var(--color-danger); }
        .summary-icon.found { background: #D1FAE5; color: var(--color-success); }
        .summary-icon.returned { background: #DBEAFE; color: var(--color-info); }
        .summary-icon.pending { background: #FEF3C7; color: var(--color-warning); }
        .summary-content { min-width: 0; }
        .summary-value { font-size: var(--font-size-3xl); font-weight: 700; color: var(--text-primary); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .summary-label { font-size: var(--font-size-sm); color: var(--text-muted); font-weight: 500; }
        .charts-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-lg); margin-bottom: var(--space-xl); }
        @media (min-width: 768px) { .charts-grid { grid-template-columns: repeat(2, 1fr); } }
        .chart-card { background: var(--bg-surface); backdrop-filter: blur(var(--glass-blur)); border: 1px solid var(--glass-border); border-radius: var(--radius-xl); padding: var(--space-lg); }
        .chart-card h2 { font-size: var(--font-size-lg); font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); display: flex; align-items: center; gap: var(--space-sm); }
        .chart-wrapper { position: relative; height: 300px; }
        .chart-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; min-height: 200px; color: var(--text-muted); text-align: center; padding: var(--space-xl); }
        .chart-empty svg { width: 64px; height: 64px; margin-bottom: var(--space-md); opacity: 0.5; }
        .chart-empty p { font-size: var(--font-size-sm); }
        .recovery-rate { margin-top: var(--space-md); padding: var(--space-md); background: var(--bg-input); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; gap: var(--space-sm); font-size: var(--font-size-sm); color: var(--text-secondary); }
        .recovery-rate .rate-value { font-size: var(--font-size-xl); font-weight: 700; color: var(--color-primary); }
        .action-buttons { display: flex; flex-wrap: wrap; gap: var(--space-md); justify-content: center; }
        .action-buttons .btn { min-width: 200px; }
        .loading-overlay { position: fixed; inset: 0; background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(4px); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 1000; gap: var(--space-md); }
        .loading-overlay.hidden { display: none; }
        .loading-spinner { width: 48px; height: 48px; border: 4px solid var(--border-light); border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .loading-overlay p { color: var(--text-secondary); font-weight: 500; }
        #alert-container { margin-bottom: var(--space-md); }
    </style>
</head>
<body>
    <header id="main-nav"></header>
    <main class="container admin-dashboard">
        <div id="loading-overlay" class="loading-overlay" role="status" aria-live="polite">
            <div class="loading-spinner" aria-hidden="true"></div>
            <p>Loading dashboard data...</p>
        </div>
        <section class="dashboard-header" aria-labelledby="dashboard-heading">
            <h1 id="dashboard-heading">Admin Dashboard</h1>
            <p class="text-muted">Overview of campus lost and found activity</p>
        </section>
        <div id="alert-container" aria-live="polite"></div>
        <section aria-labelledby="summary-heading">
            <h2 id="summary-heading" class="visually-hidden">Summary Statistics</h2>
            <div class="summary-grid" id="summary-grid"></div>
        </section>
`, 'utf8');
console.log('Admin HTML Part 1 written');
