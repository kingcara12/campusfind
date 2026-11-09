const fs = require('fs');
const src = 'c:\\Users\\King Jerald Cara\\School Works\\websytems\\FINAL PROJECT\\CAMPUSFIND\\public\\admin.html';
const dest = 'c:\\Users\\King Jerald Cara\\School Works\\websytems\\FINAL PROJECT\\CAMPUSFIND\\public\\admin-reports.html';

let html = fs.readFileSync(src, 'utf8');

// Replace title
html = html.replace('Admin Dashboard — CampusFind', 'Admin Reports — CampusFind');

// Remove Chart.js script tag
html = html.replace('<script src="/js/vendor/chart.umd.js"></script>', '');

// Replace styles and main content for reports
const reportStyles = `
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
        @media print {
            header, .report-actions, .loading-overlay { display: none !important; }
            body { background: white !important; color: black !important; }
            .report-section { box-shadow: none !important; border: 1px solid #ccc !important; break-inside: avoid; margin-bottom: var(--space-md); }
            table.report-table th { background: #f0f0f0 !important; color: black !important; }
        }
`;

html = html.replace(/<style>.*?<\/style>/s, `<style>${reportStyles}</style>`);
fs.writeFileSync(dest, html, 'utf8');
console.log('Base reports template created.');
