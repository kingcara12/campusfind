import os

path = "c:/Users/King Jerald Cara/School Works/websytems/FINAL PROJECT/CAMPUSFIND/public/admin-reports.html"

with open(path, "w", encoding="utf-8") as f:
    f.write("""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Reports — CampusFind</title>
    <link rel="stylesheet" href="/css/style.css">
    <style>
        .reports-container { padding-top: var(--space-xl); padding-bottom: var(--space-2xl); }
        .reports-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-xl); flex-wrap: wrap; gap: var(--space-md); }
        .reports-header h1 { font-size: var(--font-size-2xl); color: var(--color-primary); margin-bottom: var(--space-xs); }
        .reports-header p { color: var(--text-muted); }
        .report-actions { display: flex; gap: var(--space-sm); flex-wrap: wrap; }
        .report-section { background: var(--bg-surface); backdrop-filter: blur(var(--glass-blur)); border: 1px solid var(--glass-border); border-radius: var(--radius-xl); padding: var(--space-lg); margin-bottom: var(--space-xl); }
        .report-section h2 { font-size: var(--font-size-lg); font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); display: flex; align-items: center; gap: var(--space-sm); }
        table.report-table { width: 100%; border-collapse: collapse; margin-top: var(--space-sm); font-size: var(--font-size-sm); }
        table.report-table th, table.report-table td { padding: var(--space-sm) var(--space-md); text-align: left; border-bottom: 1px solid var(--border-light); }
        table.report-table th { background: rgba(59, 130, 246, 0.1); color: var(--color-primary); font-weight: 600; }
        table.report-table tr:hover { background: rgba(255, 255, 255, 0.5); }
        .loading-overlay { position: fixed; inset: 0; background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(4px); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 1000; gap: var(--space-md); }
        .loading-overlay.hidden { display: none; }
        .loading-spinner { width: 48px; height: 48px; border: 4px solid var(--border-light); border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .loading-overlay p { color: var(--text-secondary); font-weight: 500; }
        @media print {
            header, .report-actions, .loading-overlay { display: none !important; }
            body { background: white !important; color: black !important; }
            .report-section { box-shadow: none !important; border: 1px solid #ccc !important; break-inside: avoid; margin-bottom: var(--space-md); }
            table.report-table th { background: #f0f0f0 !important; color: black !important; }
        }
    </style>
</head>
<body>
    <header id="main-nav"></header>
""")
print("Head written")
