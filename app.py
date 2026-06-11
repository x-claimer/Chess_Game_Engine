import streamlit as st

st.set_page_config(
    page_title="Chess Engine",
    page_icon="♞",
    layout="wide",
    initial_sidebar_state="expanded",
    menu_items={"About": "Chess Engine — Play & Learn. Built with Python + Streamlit."},
)

play     = st.Page("pages/play.py",     title="Play",     icon="▶️",  default=True)
openings = st.Page("pages/openings.py", title="Openings", icon="📚")
about    = st.Page("pages/about.py",    title="About",    icon="ℹ️")

pg = st.navigation([play, openings, about])

# Sidebar branding
with st.sidebar:
    st.markdown(
        "<div style='text-align:center;padding:8px 0 16px'>"
        "<span style='font-size:40px'>♞</span><br>"
        "<span style='font-size:18px;font-weight:700;color:#e2e8f0'>Chess</span>"
        "<span style='font-size:18px;font-weight:700;color:#f59e0b'>Engine</span>"
        "</div>",
        unsafe_allow_html=True,
    )
    st.markdown("---")

pg.run()
