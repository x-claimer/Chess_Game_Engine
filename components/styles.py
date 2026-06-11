import streamlit as st

_CSS = """
<style>
/* ── Hide Streamlit chrome ─────────────────────────────── */
#MainMenu, footer, header { visibility: hidden; }

/* ── Board drop shadow ─────────────────────────────────── */
.board-wrap svg {
    border-radius: 6px;
    box-shadow: 0 20px 48px rgba(0,0,0,0.7);
    display: block;
    margin: 0 auto;
}

/* ── Status banner ─────────────────────────────────────── */
.status-banner {
    padding: 10px 16px;
    border-radius: 8px;
    font-weight: 600;
    font-size: 15px;
    text-align: center;
    margin-bottom: 12px;
}
.status-playing  { background:#1e3a5f; color:#93c5fd; border:1px solid #3b82f6; }
.status-check    { background:#450a0a; color:#fca5a5; border:1px solid #ef4444; }
.status-over-win { background:#052e16; color:#86efac; border:1px solid #22c55e; }
.status-draw     { background:#1e293b; color:#94a3b8; border:1px solid #475569; }
.status-ai       { background:#2d1b00; color:#fcd34d; border:1px solid #f59e0b; }

/* ── Move history ─────────────────────────────────────── */
.move-history {
    font-family: 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.9;
    color: #94a3b8;
    max-height: 260px;
    overflow-y: auto;
    padding: 8px 0;
}
.move-num  { color:#475569; margin-right:4px; }
.move-w    { color:#e2e8f0; }
.move-b    { color:#94a3b8; }

/* ── Captured pieces strip ───────────────────────────── */
.cap-row { font-size: 20px; letter-spacing: 1px; min-height: 28px; }

/* ── Opening card ────────────────────────────────────── */
.opening-card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 12px;
    padding: 18px;
    margin-bottom: 12px;
    transition: border-color 0.2s;
}
.opening-card:hover { border-color: #f59e0b; }
.opening-moves span {
    font-family: monospace;
    font-size: 13px;
    background: #0f172a;
    border: 1px solid #334155;
    border-radius: 4px;
    padding: 2px 7px;
    margin-right: 4px;
    color: #f59e0b;
    display: inline-block;
    margin-bottom: 4px;
}

/* ── Sidebar nav ─────────────────────────────────────── */
section[data-testid="stSidebar"] {
    background: #1e293b;
    border-right: 1px solid #334155;
}
</style>
"""


def inject_styles():
    st.markdown(_CSS, unsafe_allow_html=True)
