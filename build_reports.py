import os
import re

src = "c:/Users/King Jerald Cara/School Works/websytems/FINAL PROJECT/CAMPUSFIND/public/admin.html"
dest = "c:/Users/King Jerald Cara/School Works/websytems/FINAL PROJECT/CAMPUSFIND/public/admin-reports.html"

with open(src, "r", encoding="utf-8") as f:
    html = f.read()

html = html.replace("Admin Dashboard — CampusFind", "Admin Reports — CampusFind")
html = html.replace('<script src="/js/vendor/chart.umd.js"></script>', '')

print("Part 1 loaded")

print_css = """
        @media print {
            header, .report-actions, .loading-overlay { display: none !important; }
            body { background: white !important; color: black !important; }
            .report-section { box-shadow: none !important; border: 1px solid #ccc !important; break-inside: avoid; margin-bottom: var(--space-md); }
            table.report-table th { background: #f0f0f0 !important; color: black !important; }
        }
        table.report-table { width: 100%; border-collapse: collapse; margin-top: var(--space-sm); font-size: var(--font-size-sm); }
        table.report-table th, table.report-table td { padding: var(--space-sm) var(--space-md); text-align: left; border-bottom: 1px solid var(--border-light); }
        table.report-table th { background: rgba(59, 130, 246, 0.1); color: var(--color-primary); font-weight: 600; }
        table.report-table tr:hover { background: rgba(255, 255, 255, 0.5); }
        .report-section { background: var(--bg-surface); backdrop-filter: blur(var(--glass-blur)); border: 1px solid var(--glass-border); border-radius: var(--radius-xl); padding: var(--space-lg); margin-bottom: var(--space-xl); }
        .report-section h2 { font-size: var(--font-size-lg); font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); display: flex; align-items: center; gap: var(--space-sm); }
        .reports-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-xl); flex-wrap: wrap; gap: var(--space-md); }
        .reports-header h1 { font-size: var(--font-size-2xl); color: var(--color-primary); margin-bottom: var(--space-xs); }
        .reports-header p { color: var(--text-muted); }
        .report-actions { display: flex; gap: var(--space-sm); flex-wrap: wrap; }
"""

html = html.replace('</style>', print_css + '</style>')

header_block = """        <div class="reports-header">
            <div>
                <h1>Summary Reports</h1>
                <p class="text-muted" id="report-date-subtitle">Generated on ...</p>
            </div>
            <div class="report-actions">
                <button type="button" id="download-csv-btn" class="btn btn-primary">📥 Download CSV</button>
                <button type="button" id="print-btn" class="btn btn-secondary">🖨️ Print Report</button>
            </div>
        </div>"""

html = re.sub(r'<section class="dashboard-header".*?</section>', header_block, html, flags=re.DOTALL)
print("Part 2 loaded")

tables_block = """        <section class="report-section" aria-labelledby="totals-heading">
            <h2 id="totals-heading"><span aria-hidden="true">📊</span> System Totals & Recovery Rate</h2>
            <div style="overflow-x: auto;">
                <table class="report-table">
                    <thead><tr><th>Metric</th><th>Count / Rate</th></tr></thead>
                    <tbody id="totals-tbody"><tr><td colspan="2" class="text-muted">Loading...</td></tr></tbody>
                </table>
            </div>
        </section>

        <section class="report-section" aria-labelledby="categories-heading">
            <h2 id="categories-heading"><span aria-hidden="true">🏷️</span> Top Categories (Lost & Found Combined)</h2>
            <div style="overflow-x: auto;">
                <table class="report-table">
                    <thead><tr><th>Category Name</th><th>Report Count</th></tr></thead>
                    <tbody id="categories-tbody"><tr><td colspan="2" class="text-muted">Loading...</td></tr></tbody>
                </table>
            </div>
        </section>

        <section class="report-section" aria-labelledby="locations-heading">
            <h2 id="locations-heading"><span aria-hidden="true">📍</span> Top Lost Locations</h2>
            <div style="overflow-x: auto;">
                <table class="report-table">
                    <thead><tr><th>Location Name</th><th>Lost Item Reports</th></tr></thead>
                    <tbody id="locations-tbody"><tr><td colspan="2" class="text-muted">Loading...</td></tr></tbody>
                </table>
            </div>
        </section>

        <section class="report-section" aria-labelledby="monthly-heading">
            <h2 id="monthly-heading"><span aria-hidden="true">📅</span> Monthly Trends (Last 12 Months)</h2>
            <div style="overflow-x: auto;">
                <table class="report-table">
                    <thead><tr><th>Month</th><th>Lost Items</th><th>Found Items</th></tr></thead>
                    <tbody id="monthly-tbody"><tr><td colspan="3" class="text-muted">Loading...</td></tr></tbody>
                </table>
            </div>
        </section>

        <section aria-labelledby="actions-heading" style="margin-top: var(--space-xl);">
            <div class="action-buttons" style="display: flex; gap: var(--space-md); justify-content: center;">
                <a href="/admin.html" class="btn btn-primary">📊 Dashboard</a>
                <a href="/admin-claims.html" class="btn btn-secondary">⚖️ Claim Review</a>
            </div>
        </section>"""

html = re.sub(r'<section aria-labelledby="charts-heading">.*?</section>\s*<section aria-labelledby="actions-heading">.*?</section>', tables_block, html, flags=re.DOTALL)
print("Part 3a loaded")


