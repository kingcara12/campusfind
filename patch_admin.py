import re

path = "c:/Users/King Jerald Cara/School Works/websytems/FINAL PROJECT/CAMPUSFIND/public/admin.html"

with open(path, "r", encoding="utf-8") as f:
    text = f.read()

text = text.replace("Claim Review — CampusFind Admin", "Admin Dashboard — CampusFind")

new_main = """    <main class="container admin-dashboard">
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
        <section aria-labelledby="charts-heading">
            <h2 id="charts-heading" class="visually-hidden">Analytics Charts</h2>
            <div class="charts-grid" id="charts-grid">
                <article class="chart-card">
                    <h2><span aria-hidden="true">📊</span> Top Categories</h2>
                    <div class="chart-wrapper">
                        <canvas id="chart-top-categories" aria-label="Top categories by report count"></canvas>
                        <div id="chart-top-categories-empty" class="chart-empty" hidden>
                            <p>No category data available</p>
                        </div>
                    </div>
                </article>
                <article class="chart-card">
                    <h2><span aria-hidden="true">📍</span> Top Lost Locations</h2>
                    <div class="chart-wrapper">
                        <canvas id="chart-top-locations" aria-label="Top locations for lost items"></canvas>
                        <div id="chart-top-locations-empty" class="chart-empty" hidden>
                            <p>No location data available</p>
                        </div>
                    </div>
                </article>
                <article class="chart-card" style="grid-column: 1 / -1;">
                    <h2><span aria-hidden="true">📈</span> Monthly Lost vs Found</h2>
                    <div class="chart-wrapper">
                        <canvas id="chart-monthly" aria-label="Monthly comparison"></canvas>
                        <div id="chart-monthly-empty" class="chart-empty" hidden>
                            <p>No monthly data available</p>
                        </div>
                    </div>
                </article>
                <article class="chart-card">
                    <h2><span aria-hidden="true">🍩</span> Found Items by Status</h2>
                    <div class="chart-wrapper" style="display: flex; flex-direction: column; align-items: center;">
                        <div style="width: 100%; max-width: 300px; height: 300px; position: relative;">
                            <canvas id="chart-status" aria-label="Status distribution"></canvas>
                        </div>
                        <div id="chart-status-empty" class="chart-empty" hidden style="width: 100%;">
                            <p>No status data available</p>
                        </div>
                    </div>
                    <div class="recovery-rate" id="recovery-rate-display" hidden>
                        <span>Recovery Rate:</span>
                        <span class="rate-value" id="recovery-rate-value">0%</span>
                    </div>
                </article>
            </div>
        </section>
        <section aria-labelledby="actions-heading" style="margin-top: var(--space-xl);">
            <div class="action-buttons" style="display: flex; gap: var(--space-md); justify-content: center;">
                <a href="/admin-claims.html" class="btn btn-primary">⚖️ Claim Review</a>
                <a href="/admin-reports.html" class="btn btn-secondary">📄 Reports</a>
            </div>
        </section>
    </main>"""

text = re.sub(r'<main class="container".*?</main>', new_main, text, flags=re.DOTALL)

# Also insert Chart.js script tag before closing body or head
if '<script src="/js/vendor/chart.umd.js"></script>' not in text:
    text = text.replace('</body>', '    <script src="/js/vendor/chart.umd.js"></script>\n</body>')

with open(path, "w", encoding="utf-8") as f:
    f.write(text)

print("Patch applied successfully.")
