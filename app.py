import streamlit as st
import random
import urllib.parse
import numpy as np
from recommender import MovieRecommender

# ── Mood definitions (self-contained, no recommender dependency) ───────────────
MOOD_KEYWORDS = {
    "Thrilling / Action-Packed":  ["action","thriller","fight","battle","explosion","chase","war","spy","assassin","heist"],
    "Mind-Bending / Cerebral":    ["dream","simulation","consciousness","philosophy","mystery","twist","illusion","time","quantum","memory"],
    "Emotional / Heartwarming":   ["family","love","friendship","hope","redemption","loss","inspiring","father","sacrifice","emotion"],
    "Epic / Adventure":           ["epic","quest","fantasy","space","exploration","hero","journey","mythic","kingdom","galaxy"],
    "Dark / Gritty":              ["crime","murder","dark","corruption","villain","noir","mafia","revenge","gothic","prison"],
    "Fun / Light-Hearted":        ["comedy","animated","humor","fun","kids","adventure","laugh","joy","colorful"],
}
ALL_MOODS = list(MOOD_KEYWORDS.keys())
MOOD_ICONS = {
    "Thrilling / Action-Packed": "💥",
    "Mind-Bending / Cerebral":   "🧠",
    "Emotional / Heartwarming":  "❤️",
    "Epic / Adventure":          "⚔️",
    "Dark / Gritty":             "🌑",
    "Fun / Light-Hearted":       "😄",
}

# ── Page Config ────────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="CineAI | AI Movie Recommendation System",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ── CSS ────────────────────────────────────────────────────────────────────────
st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800&family=Inter:wght@300;400;500;600&display=swap');
html,body,[class*="css"]{font-family:'Inter',sans-serif;}
.stApp{background:linear-gradient(135deg,#0b0f19 0%,#111827 50%,#0f172a 100%);color:#f8fafc;}
.hero-title{font-family:'Outfit',sans-serif;font-size:3rem;font-weight:800;
  background:linear-gradient(135deg,#60a5fa,#a855f7,#ec4899);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:.2rem;}
.hero-subtitle{font-size:1.05rem;color:#94a3b8;margin-bottom:1.5rem;}
.glass-card{background:rgba(30,41,59,.6);backdrop-filter:blur(16px);
  border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:18px;margin-bottom:18px;
  transition:transform .3s,box-shadow .3s,border-color .3s;}
.glass-card:hover{transform:translateY(-6px);border-color:rgba(168,85,247,.45);
  box-shadow:0 14px 32px rgba(0,0,0,.45),0 0 20px rgba(168,85,247,.2);}
.poster-img{width:100%;border-radius:12px;object-fit:cover;
  box-shadow:0 8px 20px rgba(0,0,0,.5);aspect-ratio:2/3;transition:transform .3s;}
.poster-img:hover{transform:scale(1.03);}
.badge-match{background:linear-gradient(135deg,#10b981,#059669);color:#fff;
  font-size:.82rem;font-weight:700;padding:4px 10px;border-radius:20px;display:inline-block;}
.badge-mood{background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;
  font-size:.82rem;font-weight:700;padding:4px 10px;border-radius:20px;display:inline-block;}
.badge-rating{background:rgba(245,158,11,.2);color:#fbbf24;
  border:1px solid rgba(245,158,11,.4);font-size:.82rem;font-weight:600;
  padding:4px 10px;border-radius:20px;display:inline-block;}
.badge-rank{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;
  font-size:.82rem;font-weight:700;padding:4px 10px;border-radius:20px;display:inline-block;}
.badge-sim{background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;
  font-size:.95rem;font-weight:700;padding:5px 14px;border-radius:20px;display:inline-block;}
.genre-tag{background:rgba(148,163,184,.15);color:#cbd5e1;font-size:.73rem;
  padding:3px 8px;border-radius:6px;margin-right:4px;margin-bottom:4px;display:inline-block;}
.compare-card{background:rgba(15,23,42,.75);border:1px solid rgba(255,255,255,.12);
  border-radius:16px;padding:22px;}
.comp-bar-outer{background:rgba(255,255,255,.07);border-radius:999px;height:8px;margin:4px 0 10px;overflow:hidden;}
.comp-bar-inner{height:100%;border-radius:999px;background:linear-gradient(90deg,#8b5cf6,#ec4899);}
.stat-box{background:rgba(30,41,59,.5);border:1px solid rgba(255,255,255,.08);
  border-radius:10px;padding:12px 16px;text-align:center;margin-bottom:8px;}
.stat-label{font-size:.78rem;color:#94a3b8;margin-bottom:2px;}
.stat-value{font-size:1.25rem;font-weight:700;color:#f1f5f9;}
.section-title{font-family:'Outfit',sans-serif;font-size:1.5rem;font-weight:700;color:#f1f5f9;margin-bottom:.3rem;}
.section-sub{font-size:.9rem;color:#64748b;margin-bottom:1.2rem;}
section[data-testid="stSidebar"]{background-color:#0a0f1e;border-right:1px solid rgba(255,255,255,.07);}
.stButton>button{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;
  font-weight:600;border:none;border-radius:12px;padding:10px 24px;
  transition:all .3s;box-shadow:0 4px 15px rgba(99,102,241,.3);width:100%;}
.stButton>button:hover{background:linear-gradient(135deg,#7c3aed,#4f46e5);
  box-shadow:0 6px 20px rgba(99,102,241,.5);transform:translateY(-2px);}
hr{border-color:rgba(255,255,255,.08);margin:1.5rem 0;}
</style>
""", unsafe_allow_html=True)


# ── Load Recommender (fresh every time, stored in session_state) ───────────────
if "rec" not in st.session_state:
    with st.spinner("🎬 Loading AI engine..."):
        st.session_state["rec"] = MovieRecommender()

rec = st.session_state["rec"]
df  = rec.df
all_titles = df["title"].tolist()
all_genres_set = set()
for g in df["genres"].dropna():
    for word in g.split():
        all_genres_set.add(word)
all_genres = ["All"] + sorted(list(all_genres_set))


# ── Self-contained feature functions (use only rec.df & rec.similarity) ────────

def search_by_person(person_name, top_n=12):
    mask = df["cast"].str.contains(person_name, case=False, na=False)
    results = df[mask].sort_values("vote_average", ascending=False).head(top_n)
    return results.to_dict("records")

def get_top_rated(top_n=10, genre_filter="All"):
    d = df.copy()
    if genre_filter != "All":
        d = d[d["genres"].str.contains(genre_filter, case=False, na=False)]
    return d.sort_values("vote_average", ascending=False).head(top_n).to_dict("records")

def mood_recommend(mood, top_n=6):
    keywords = MOOD_KEYWORDS.get(mood, [])
    scored = []
    for idx, row in df.iterrows():
        tags = str(row.get("tags", "")).lower()
        score = sum(1 for kw in keywords if kw in tags)
        if score > 0:
            scored.append((score, float(row["vote_average"]), idx))
    scored.sort(reverse=True)
    return [df.iloc[idx].to_dict() for _, _, idx in scored[:top_n]]

def compare_movies(title_a, title_b):
    ma = df[df["title"].str.lower() == title_a.lower()]
    mb = df[df["title"].str.lower() == title_b.lower()]
    if ma.empty or mb.empty:
        return None, None, None
    ia, ib = ma.index[0], mb.index[0]
    sim_score = round(float(rec.similarity[ia][ib]) * 100, 1)
    feat = np.array(rec.vectorizer.get_feature_names_out())
    r1 = rec.tfidf_matrix[ia].toarray()[0]
    r2 = rec.tfidf_matrix[ib].toarray()[0]
    common_weights = r1 * r2
    top_idx = common_weights.argsort()[::-1][:4]
    common = [feat[i] for i in top_idx if common_weights[i] > 0]
    return ma.iloc[0].to_dict(), mb.iloc[0].to_dict(), {"similarity": sim_score, "common_terms": common}

def get_all_people():
    people = set()
    for cast_str in df["cast"].dropna():
        for name in cast_str.split(","):
            name = name.strip()
            if name:
                people.add(name)
    return sorted(list(people))


# ── Session state defaults ─────────────────────────────────────────────────────
if "selected_movie" not in st.session_state:
    st.session_state["selected_movie"] = "Interstellar"
if "watchlist" not in st.session_state:
    st.session_state["watchlist"] = []
if "chat_history" not in st.session_state:
    st.session_state["chat_history"] = [
        {"role": "assistant", "content": "👋 Hey! I'm **CineBot**, your AI movie assistant.\n\nTry asking me things like:\n- *Recommend movies like Inception*\n- *Show me top action movies*\n- *I'm in a dark mood*\n- *Who stars in Interstellar?*\n- *Compare Inception and Interstellar*\n- *Add Dune to my watchlist*"}
    ]


# ── Sidebar ────────────────────────────────────────────────────────────────────
st.sidebar.markdown("### ⚙️ Engine Controls")
mode = st.sidebar.radio("Select Mode", [
    "🎬 Single Movie",
    "🔀 Multi-Movie Blender",
    "🔍 Search by Actor/Director",
    "📊 Top Rated Movies",
    "🎭 Mood-Based Picks",
    "⚖️ Movie Comparison",
    "❤️ My Watchlist",
    "💬 Movie Chat",
    "🧠 How AI Works",
], index=0)

top_n        = st.sidebar.slider("Number of Recommendations", 3, 10, 5)
min_rating   = st.sidebar.slider("Minimum Rating ⭐", 0.0, 9.0, 6.0, 0.5)
genre_filter = st.sidebar.selectbox("Filter by Genre", all_genres)

st.sidebar.markdown("---")
wl_count = len(st.session_state["watchlist"])
st.sidebar.markdown(f"""
<div style="font-size:.85rem;color:#94a3b8;text-align:center;">
  <strong>CineAI Engine v2.0</strong><br>
  TF-IDF &amp; Cosine Similarity<br>
  Pandas • Scikit-Learn • Streamlit<br><br>
  <span style="color:#a855f7;">❤️ Watchlist: {wl_count} movie{'s' if wl_count!=1 else ''}</span>
</div>
""", unsafe_allow_html=True)


# ── Header ─────────────────────────────────────────────────────────────────────
ch, cs = st.columns([4, 1])
with ch:
    st.markdown('<div class="hero-title">🎬 CineAI Recommender</div>', unsafe_allow_html=True)
    st.markdown('<div class="hero-subtitle">Discover your next favourite movie — powered by Machine Learning & NLP.</div>', unsafe_allow_html=True)
with cs:
    st.markdown("<div style='height:28px'></div>", unsafe_allow_html=True)
    if st.button("🎲 Surprise Me!"):
        st.session_state["selected_movie"] = random.choice(all_titles)
        st.rerun()


# ── Helpers ────────────────────────────────────────────────────────────────────
def gh(genres_str, limit=None):
    parts = str(genres_str).split()
    if limit: parts = parts[:limit]
    return " ".join(f'<span class="genre-tag">{g}</span>' for g in parts)

def trailer_link(title):
    q = urllib.parse.quote_plus(f"{title} official trailer")
    return f"https://www.youtube.com/results?search_query={q}"

def movie_card(movie, badge_html="", key_prefix=""):
    title     = movie.get("title","")
    poster    = movie.get("poster_url","")
    rating    = float(movie.get("vote_average", 0))
    year      = str(movie.get("release_date",""))[:4]
    genres_s  = str(movie.get("genres",""))
    overview  = str(movie.get("overview",""))
    cast      = str(movie.get("cast",""))

    st.markdown(f"""
    <div class="glass-card">
      <img src="{poster}" class="poster-img" alt="{title}">
      <div style="margin-top:12px;margin-bottom:8px;">{badge_html}</div>
      <div style="font-size:1.05rem;font-weight:700;line-height:1.3;margin-bottom:6px;
                  max-height:2.6rem;overflow:hidden;">{title}</div>
      <div style="margin-bottom:8px;">
        <span class="badge-rating">⭐ {rating:.1f}</span>
        <span style="font-size:.78rem;color:#94a3b8;margin-left:6px;">{year}</span>
      </div>
      <div>{gh(genres_s, 2)}</div>
    </div>
    """, unsafe_allow_html=True)

    turl = trailer_link(title)
    st.markdown(f"""
    <a href="{turl}" target="_blank"
       style="display:block;text-align:center;margin-top:-8px;margin-bottom:6px;
              background:linear-gradient(135deg,#ef4444,#b91c1c);
              color:#fff;font-weight:600;font-size:.82rem;padding:7px;
              border-radius:10px;text-decoration:none;">▶ Watch Trailer</a>
    """, unsafe_allow_html=True)

    in_wl = title in st.session_state["watchlist"]
    label = "❤️ Saved" if in_wl else "🤍 Watchlist"
    uid = f"wl_{key_prefix}_{title}_{random.randint(0,99999)}"
    if st.button(label, key=uid):
        if in_wl:
            st.session_state["watchlist"].remove(title)
        else:
            if title not in st.session_state["watchlist"]:
                st.session_state["watchlist"].append(title)
        st.rerun()


# ══════════════════════════════════════════════════════════════════════════════
# MODE 1 — SINGLE MOVIE
# ══════════════════════════════════════════════════════════════════════════════
if mode == "🎬 Single Movie":
    default_idx = all_titles.index(st.session_state["selected_movie"]) \
        if st.session_state["selected_movie"] in all_titles else 0
    sel = st.selectbox("🔍 Select or type a movie you love:", all_titles, index=default_idx, key="sm_sel")
    st.session_state["selected_movie"] = sel

    row = df[df["title"] == sel].iloc[0]
    st.markdown("### 📌 Selected Movie")
    c1, c2 = st.columns([1, 3])
    with c1:
        st.markdown(f'<img src="{row["poster_url"]}" class="poster-img">', unsafe_allow_html=True)
    with c2:
        st.markdown(f"## {row['title']} ({str(row['release_date'])[:4]})")
        st.markdown(f"""
        <div><span class="badge-rating">⭐ {float(row['vote_average']):.1f}/10</span>&nbsp;{gh(row['genres'])}</div><br>
        """, unsafe_allow_html=True)
        st.markdown(f"**Overview:** {row['overview']}")
        st.markdown(f"**Cast & Crew:** {row['cast']}")
        st.markdown(f"""
        <a href="{trailer_link(sel)}" target="_blank"
           style="display:inline-block;margin-top:10px;padding:8px 18px;
                  background:linear-gradient(135deg,#ef4444,#b91c1c);
                  color:#fff;font-weight:600;border-radius:10px;text-decoration:none;">
           ▶ Trailer on YouTube</a>
        """, unsafe_allow_html=True)
        in_wl = sel in st.session_state["watchlist"]
        if st.button("❤️ In Watchlist" if in_wl else "🤍 Add to Watchlist", key="wl_hero"):
            if in_wl: st.session_state["watchlist"].remove(sel)
            else: st.session_state["watchlist"].append(sel)
            st.rerun()

    st.markdown("---")
    st.markdown(f"### 🚀 Top {top_n} AI Recommendations")
    recs, err = rec.recommend(sel, top_n=top_n, min_rating=min_rating, genre_filter=genre_filter)
    if err:
        st.error(err)
    elif not recs:
        st.warning("No results. Try lowering the rating threshold.")
    else:
        cols = st.columns(min(len(recs), 5))
        for i, r in enumerate(recs):
            terms = ", ".join(r.get("common_terms", [])) or "Theme & Genre"
            with cols[i % len(cols)]:
                movie_card(r, f'<span class="badge-match">⚡ {r["match_percentage"]}% Match</span>', "sm")
                with st.expander("📖 Details & AI Reason"):
                    st.write(f"**Shared features:** _{terms}_")
                    st.write(r.get("overview", ""))
                    st.write(f"**Cast:** {r.get('cast','')}")


# ══════════════════════════════════════════════════════════════════════════════
# MODE 2 — MULTI-MOVIE BLENDER
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "🔀 Multi-Movie Blender":
    st.markdown('<div class="section-title">🔀 Multi-Movie Theme Blender</div>', unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Select 2–3 movies — the AI blends their themes into a hybrid list.</div>', unsafe_allow_html=True)
    defaults = ["Interstellar","Inception"] if "Interstellar" in all_titles else all_titles[:2]
    blend_sel = st.multiselect("Choose 2 or 3 movies:", all_titles, default=defaults, max_selections=3)
    if len(blend_sel) < 2:
        st.info("Please select at least 2 movies.")
    else:
        st.markdown(f"#### 🧬 Blending: **{' + '.join(blend_sel)}**")
        blend_recs = rec.blend_recommend(blend_sel, top_n=top_n)
        if blend_recs:
            cols = st.columns(min(len(blend_recs), 5))
            for i, r in enumerate(blend_recs):
                with cols[i % len(cols)]:
                    movie_card(r, f'<span class="badge-match">⚡ {r["match_percentage"]}% Hybrid</span>', "bl")
                    with st.expander("📖 Overview"):
                        st.write(r.get("overview",""))


# ══════════════════════════════════════════════════════════════════════════════
# MODE 3 — SEARCH BY ACTOR / DIRECTOR
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "🔍 Search by Actor/Director":
    st.markdown('<div class="section-title">🔍 Search by Actor or Director</div>', unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Find all movies in the dataset featuring a specific person.</div>', unsafe_allow_html=True)

    all_people = get_all_people()
    person = st.selectbox("Select a person:", [""] + all_people, index=0, key="ps")
    if not person:
        st.info("Select a name from the dropdown.")
    else:
        results = search_by_person(person, top_n=12)
        if not results:
            st.warning(f"No movies found for **{person}**.")
        else:
            st.markdown(f"#### 🎭 {len(results)} movie(s) featuring **{person}**")
            cols = st.columns(min(len(results), 5))
            for i, r in enumerate(results):
                with cols[i % len(cols)]:
                    movie_card(r, f'<span class="badge-rating">⭐ {float(r["vote_average"]):.1f}</span>', "pe")
                    with st.expander("📖 Overview"):
                        st.write(r.get("overview",""))


# ══════════════════════════════════════════════════════════════════════════════
# MODE 4 — TOP RATED
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "📊 Top Rated Movies":
    st.markdown('<div class="section-title">📊 Top Rated Movies</div>', unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Highest rated films, sorted by IMDb-style score.</div>', unsafe_allow_html=True)
    top_genre = st.selectbox("Filter by Genre:", all_genres, key="tg")
    top_results = get_top_rated(top_n=top_n, genre_filter=top_genre)
    if not top_results:
        st.warning("No movies found.")
    else:
        cols = st.columns(min(len(top_results), 5))
        for i, r in enumerate(top_results):
            with cols[i % len(cols)]:
                movie_card(r, f'<span class="badge-rank">#{i+1} Ranked</span>', "tr")
                with st.expander("📖 Overview"):
                    st.write(r.get("overview",""))
                    st.write(f"**Cast:** {r.get('cast','')}")


# ══════════════════════════════════════════════════════════════════════════════
# MODE 5 — MOOD-BASED PICKS
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "🎭 Mood-Based Picks":
    st.markdown("<div class=\"section-title\">🎭 What's Your Mood?</div>", unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Pick how you feel — the AI finds movies that match your vibe.</div>', unsafe_allow_html=True)
    sel_mood = st.radio(
        "Choose a mood:",
        ALL_MOODS,
        format_func=lambda m: f"{MOOD_ICONS.get(m,'')} {m}",
        horizontal=True,
        key="mood_r"
    )
    mood_recs = mood_recommend(sel_mood, top_n=top_n)
    if not mood_recs:
        st.warning("No matches. Try another mood!")
    else:
        st.markdown(f"#### {MOOD_ICONS.get(sel_mood,'')} Best picks for **{sel_mood}** mood")
        cols = st.columns(min(len(mood_recs), 5))
        for i, r in enumerate(mood_recs):
            with cols[i % len(cols)]:
                movie_card(r, f'<span class="badge-mood">{MOOD_ICONS.get(sel_mood,"")} Mood Match</span>', "mo")
                with st.expander("📖 Overview"):
                    st.write(r.get("overview",""))


# ══════════════════════════════════════════════════════════════════════════════
# MODE 6 — MOVIE COMPARISON
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "⚖️ Movie Comparison":
    st.markdown('<div class="section-title">⚖️ Movie Comparison</div>', unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Compare two movies side-by-side — stats, themes & AI similarity.</div>', unsafe_allow_html=True)
    ca, cb = st.columns(2)
    with ca:
        movie_a = st.selectbox("🎬 Movie A:", all_titles, index=0, key="cmp_a")
    with cb:
        movie_b = st.selectbox("🎬 Movie B:", all_titles, index=1 if len(all_titles)>1 else 0, key="cmp_b")

    if movie_a == movie_b:
        st.warning("Please pick two different movies.")
    else:
        da, db, info = compare_movies(movie_a, movie_b)
        if da is None:
            st.error("One or both movies not found.")
        else:
            sim = info["similarity"]
            common = info["common_terms"]
            st.markdown(f"""
            <div style="text-align:center;margin:16px 0 24px;">
              <span class="badge-sim">🔗 AI Similarity: {sim}%</span>
              <div style="margin-top:10px;font-size:.9rem;color:#94a3b8;">
                Shared themes: <strong style="color:#e2e8f0;">{', '.join(common) if common else 'None detected'}</strong>
              </div>
            </div>
            """, unsafe_allow_html=True)

            def render_side(col, movie_dict, label):
                with col:
                    title  = movie_dict.get("title","")
                    poster = movie_dict.get("poster_url","")
                    rating = float(movie_dict.get("vote_average",0))
                    year   = str(movie_dict.get("release_date",""))[:4]
                    genres_s = str(movie_dict.get("genres",""))
                    overview = str(movie_dict.get("overview",""))[:280]
                    cast     = str(movie_dict.get("cast",""))
                    pct      = (rating / 10) * 100
                    turl     = trailer_link(title)
                    st.markdown(f"""
                    <div class="compare-card">
                      <h3>{label}: {title}</h3>
                      <img src="{poster}" class="poster-img">
                      <div style="margin-top:14px;">
                        <div class="stat-box"><div class="stat-label">IMDb Rating</div>
                          <div class="stat-value">⭐ {rating:.1f}</div></div>
                        <div class="stat-box"><div class="stat-label">Year</div>
                          <div class="stat-value">{year}</div></div>
                        <div style="margin-top:10px;">{gh(genres_s)}</div>
                        <p style="margin-top:12px;font-size:.85rem;color:#94a3b8;line-height:1.5;">{overview}…</p>
                        <p style="font-size:.82rem;color:#64748b;"><strong>Cast:</strong> {cast}</p>
                        <div class="stat-label">Rating bar</div>
                        <div class="comp-bar-outer"><div class="comp-bar-inner" style="width:{pct}%"></div></div>
                        <a href="{turl}" target="_blank"
                           style="display:block;text-align:center;margin-top:10px;padding:8px;
                                  background:linear-gradient(135deg,#ef4444,#b91c1c);
                                  color:#fff;font-weight:600;border-radius:10px;text-decoration:none;">▶ Trailer</a>
                      </div>
                    </div>
                    """, unsafe_allow_html=True)

            col_a, col_b = st.columns(2)
            render_side(col_a, da, "🅰")
            render_side(col_b, db, "🅱")


# ══════════════════════════════════════════════════════════════════════════════
# MODE 7 — MY WATCHLIST
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "❤️ My Watchlist":
    st.markdown('<div class="section-title">❤️ My Watchlist</div>', unsafe_allow_html=True)
    if not st.session_state["watchlist"]:
        st.markdown("""
        <div style="text-align:center;padding:60px 20px;color:#64748b;">
          <div style="font-size:3rem;">🎬</div>
          <div style="font-size:1.1rem;margin-top:10px;">Your watchlist is empty.</div>
          <div style="font-size:.9rem;margin-top:6px;">Add movies using the 🤍 Watchlist button on any card.</div>
        </div>
        """, unsafe_allow_html=True)
    else:
        st.markdown(f'<div class="section-sub">{len(st.session_state["watchlist"])} saved movie(s)</div>', unsafe_allow_html=True)
        if st.button("🗑️ Clear Entire Watchlist"):
            st.session_state["watchlist"] = []
            st.rerun()
        wl_movies = []
        for title in st.session_state["watchlist"]:
            m = df[df["title"] == title]
            if not m.empty:
                wl_movies.append(m.iloc[0].to_dict())
        cols = st.columns(min(len(wl_movies), 5))
        for i, movie in enumerate(wl_movies):
            with cols[i % len(cols)]:
                movie_card(movie, '<span class="badge-match">❤️ Saved</span>', "wl")
                with st.expander("📖 Overview"):
                    st.write(movie.get("overview",""))
                if st.button("🗑 Remove", key=f"rm_{movie['title']}"):
                    st.session_state["watchlist"].remove(movie["title"])
                    st.rerun()


# ══════════════════════════════════════════════════════════════════════════════
# MODE 8 — HOW AI WORKS
# ══════════════════════════════════════════════════════════════════════════════
# ══════════════════════════════════════════════════════════════════════════════
# MODE 9 — MOVIE CHAT
# ══════════════════════════════════════════════════════════════════════════════
elif mode == "💬 Movie Chat":
    st.markdown('<div class="section-title">💬 Movie Chat</div>', unsafe_allow_html=True)
    st.markdown('<div class="section-sub">Ask me anything about movies — I\'ll find recommendations, cast info, comparisons & more.</div>', unsafe_allow_html=True)

    # ── Chatbot brain ──────────────────────────────────────────────────────────
    def chatbot_response(user_msg):
        msg = user_msg.lower().strip()
        titles_lower = {t.lower(): t for t in all_titles}

        # ── Helper: find a movie title mentioned in message ──────────────────
        def find_title(text):
            for lt, orig in titles_lower.items():
                if lt in text:
                    return orig
            return None

        # ── Helper: find genre mentioned ─────────────────────────────────────
        def find_genre(text):
            for g in all_genres_set:
                if g.lower() in text:
                    return g
            return None

        # ── Helper: find mood mentioned ──────────────────────────────────────
        def find_mood(text):
            mood_map = {
                "thrill": "Thrilling / Action-Packed",
                "action": "Thrilling / Action-Packed",
                "exciting": "Thrilling / Action-Packed",
                "mind": "Mind-Bending / Cerebral",
                "cerebral": "Mind-Bending / Cerebral",
                "confusing": "Mind-Bending / Cerebral",
                "twist": "Mind-Bending / Cerebral",
                "emotional": "Emotional / Heartwarming",
                "sad": "Emotional / Heartwarming",
                "heart": "Emotional / Heartwarming",
                "cry": "Emotional / Heartwarming",
                "epic": "Epic / Adventure",
                "adventure": "Epic / Adventure",
                "fantasy": "Epic / Adventure",
                "dark": "Dark / Gritty",
                "gritty": "Dark / Gritty",
                "noir": "Dark / Gritty",
                "crime": "Dark / Gritty",
                "fun": "Fun / Light-Hearted",
                "light": "Fun / Light-Hearted",
                "comedy": "Fun / Light-Hearted",
                "funny": "Fun / Light-Hearted",
            }
            for kw, mood in mood_map.items():
                if kw in text:
                    return mood
            return None

        # ── Helper: format movie list as markdown ────────────────────────────
        def fmt_movies(movies_list, max_n=5):
            if not movies_list:
                return "😕 Sorry, no movies matched that query."
            lines = []
            for i, m in enumerate(movies_list[:max_n]):
                title   = m.get("title", "")
                rating  = float(m.get("vote_average", 0))
                year    = str(m.get("release_date", ""))[:4]
                genres  = str(m.get("genres", "")).replace(" ", " · ")
                match   = m.get("match_percentage", None)
                badge   = f" — ⚡ {match}% match" if match else ""
                lines.append(f"**{i+1}. {title}** ({year}){badge}  \n"
                             f"   ⭐ {rating:.1f} · {genres}")
            return "\n\n".join(lines)

        # ── GREETINGS ────────────────────────────────────────────────────────
        greetings = ["hi","hello","hey","sup","yo","howdy"]
        if any(g == msg or msg.startswith(g+" ") for g in greetings):
            return "👋 Hey there! Ask me to recommend movies, compare two films, find movies by mood, genre, or actor. What are you in the mood for?"

        # ── HELP ────────────────────────────────────────────────────────────
        if "help" in msg or "what can you" in msg:
            return ("🎬 **Here's what I can do:**\n\n"
                    "- `recommend movies like Inception`\n"
                    "- `show me top sci-fi movies`\n"
                    "- `I'm in a dark / thrilling / emotional mood`\n"
                    "- `who stars in Interstellar?`\n"
                    "- `tell me about The Dark Knight`\n"
                    "- `compare Inception and Interstellar`\n"
                    "- `add Dune to my watchlist`\n"
                    "- `show my watchlist`\n"
                    "- `top rated movies`\n"
                    "- `surprise me`")

        # ── SURPRISE ────────────────────────────────────────────────────────
        if "surprise" in msg or "random" in msg:
            pick = random.choice(all_titles)
            row = df[df["title"] == pick].iloc[0]
            return (f"🎲 **Random Pick:** {pick} ({str(row['release_date'])[:4]})\n\n"
                    f"⭐ {float(row['vote_average']):.1f} · {row['genres']}\n\n"
                    f"{row['overview']}")

        # ── WATCHLIST: SHOW ──────────────────────────────────────────────────
        if ("my watchlist" in msg or "show watchlist" in msg or "watchlist" in msg) \
                and any(w in msg for w in ["show","my","what","list","view"]):
            wl = st.session_state["watchlist"]
            if not wl:
                return "❤️ Your watchlist is empty. Add movies by saying *'add Inception to my watchlist'*!"
            return f"❤️ **Your Watchlist ({len(wl)} movies):**\n\n" + "\n".join(f"• {t}" for t in wl)

        # ── WATCHLIST: ADD ───────────────────────────────────────────────────
        if any(w in msg for w in ["add","save","bookmark"]) and "watchlist" in msg:
            t = find_title(msg)
            if t:
                if t not in st.session_state["watchlist"]:
                    st.session_state["watchlist"].append(t)
                    return f"✅ **{t}** has been added to your watchlist! ❤️"
                return f"**{t}** is already in your watchlist."
            return "🤔 Which movie would you like to add? Try: *'add Inception to my watchlist'*"

        # ── WATCHLIST: REMOVE ────────────────────────────────────────────────
        if any(w in msg for w in ["remove","delete"]) and "watchlist" in msg:
            t = find_title(msg)
            if t and t in st.session_state["watchlist"]:
                st.session_state["watchlist"].remove(t)
                return f"🗑️ **{t}** removed from your watchlist."
            return "🤔 I couldn't find that movie in your watchlist."

        # ── COMPARE ─────────────────────────────────────────────────────────
        if any(w in msg for w in ["compare","vs","versus","difference between"]):
            found = [orig for lt, orig in titles_lower.items() if lt in msg]
            if len(found) >= 2:
                da, db, info = compare_movies(found[0], found[1])
                if info:
                    common = ", ".join(info["common_terms"]) if info["common_terms"] else "None detected"
                    return (f"⚖️ **{found[0]}** vs **{found[1]}**\n\n"
                            f"🔗 AI Similarity: **{info['similarity']}%**\n"
                            f"Shared themes: _{common}_\n\n"
                            f"⭐ {found[0]}: **{float(da['vote_average']):.1f}** · "
                            f"⭐ {found[1]}: **{float(db['vote_average']):.1f}**")
            return "🤔 Please mention two movie titles. E.g. *'compare Inception and Interstellar'*"

        # ── CAST / WHO STARS ────────────────────────────────────────────────
        if any(w in msg for w in ["who star","who is in","cast of","cast in","actors in","starring"]):
            t = find_title(msg)
            if t:
                row = df[df["title"] == t].iloc[0]
                return f"🎭 **Cast of {t}:**\n\n{row['cast']}"
            return "🤔 Which movie's cast are you looking for?"

        # ── MOVIE INFO / TELL ME ABOUT ───────────────────────────────────────
        if any(w in msg for w in ["tell me about","what is","info on","about","describe","details"]):
            t = find_title(msg)
            if t:
                row = df[df["title"] == t].iloc[0]
                return (f"🎬 **{t}** ({str(row['release_date'])[:4]})\n\n"
                        f"⭐ {float(row['vote_average']):.1f}/10 · {row['genres']}\n\n"
                        f"{row['overview']}\n\n"
                        f"**Cast:** {row['cast']}")

        # ── TOP RATED ────────────────────────────────────────────────────────
        if any(w in msg for w in ["top rated","best movies","highest rated","best rated"]):
            g = find_genre(msg)
            results = get_top_rated(top_n=5, genre_filter=g or "All")
            prefix = f"🏆 **Top Rated {g or ''} Movies:**\n\n"
            return prefix + fmt_movies(results)

        # ── MOOD ────────────────────────────────────────────────────────────
        mood_triggers = ["mood","feeling","feel like","want something","in the mood",
                         "dark","thrilling","emotional","epic","cerebral","fun",
                         "funny","action","exciting","sad","heart","crime","adventure"]
        if any(w in msg for w in mood_triggers):
            mood = find_mood(msg)
            if mood:
                results = mood_recommend(mood, top_n=5)
                icon = MOOD_ICONS.get(mood, "")
                return f"{icon} **{mood} picks:**\n\n" + fmt_movies(results)

        # ── GENRE SEARCH ─────────────────────────────────────────────────────
        g = find_genre(msg)
        if g and any(w in msg for w in ["movies","films","show","find","suggest","recommend","give"]):
            results = get_top_rated(top_n=5, genre_filter=g)
            return f"🎬 **Top {g} Movies:**\n\n" + fmt_movies(results)

        # ── RECOMMEND SIMILAR ────────────────────────────────────────────────
        recommend_triggers = ["recommend","similar to","like","movies like","suggest",
                              "related to","if i liked","if i like","because i liked"]
        if any(w in msg for w in recommend_triggers):
            t = find_title(msg)
            if t:
                recs, err = rec.recommend(t, top_n=5, min_rating=0, genre_filter="All")
                if err or not recs:
                    return f"😕 Couldn't find recommendations for **{t}**."
                return f"🎬 **Because you like {t}, try:**\n\n" + fmt_movies(recs)
            return "🤔 Which movie should I base recommendations on? E.g. *'recommend movies like Inception'*"

        # ── DIRECT MOVIE TITLE MENTIONED ─────────────────────────────────────
        t = find_title(msg)
        if t:
            recs, _ = rec.recommend(t, top_n=5, min_rating=0, genre_filter="All")
            return f"🎬 **Movies similar to {t}:**\n\n" + fmt_movies(recs)

        # ── FALLBACK ────────────────────────────────────────────────────────
        return ("🤖 I'm not sure what you mean. Try:\n"
                "- *'recommend movies like Inception'*\n"
                "- *'show top action movies'*\n"
                "- *'I'm in a dark mood'*\n"
                "- *'compare Dune and Interstellar'*\n"
                "- Type **help** to see all commands")

    # ── Chat UI ────────────────────────────────────────────────────────────────
    # Render history
    for msg in st.session_state["chat_history"]:
        with st.chat_message(msg["role"], avatar="🤖" if msg["role"]=="assistant" else "🧑"):
            st.markdown(msg["content"])

    # Input
    if user_input := st.chat_input("Ask me anything about movies..."):
        # Show user message
        st.session_state["chat_history"].append({"role": "user", "content": user_input})
        with st.chat_message("user", avatar="🧑"):
            st.markdown(user_input)

        # Generate & show bot response
        response = chatbot_response(user_input)
        st.session_state["chat_history"].append({"role": "assistant", "content": response})
        with st.chat_message("assistant", avatar="🤖"):
            st.markdown(response)

    # Clear chat button
    if len(st.session_state["chat_history"]) > 1:
        if st.button("🗑️ Clear Chat", key="clear_chat"):
            st.session_state["chat_history"] = [
                {"role": "assistant", "content": "👋 Chat cleared! What would you like to know?"}
            ]
            st.rerun()

elif mode == "🧠 How AI Works":
    st.markdown('<div class="section-title">🧠 How Content-Based AI Works</div>', unsafe_allow_html=True)
    st.write("This engine uses **Content-Based Filtering** with NLP — no user login or history required.")
    st.markdown("""
    #### Step 1 — Feature Engineering
    $$\\text{tags} = \\text{Genres} + \\text{Overview} + \\text{Keywords} + \\text{Cast}$$

    #### Step 2 — TF-IDF Vectorization
    Converts text to a 5000-dimensional numerical vector per movie.
    $$\\text{TF-IDF}(t,d) = \\text{TF}(t,d) \\times \\log\\left(\\frac{N}{\\text{DF}(t)}\\right)$$

    #### Step 3 — Cosine Similarity
    $$\\cos(\\theta) = \\frac{\\vec{A} \\cdot \\vec{B}}{|\\vec{A}| \\cdot |\\vec{B}|}$$

    #### New Features in v2.0
    | Feature | Method |
    |---|---|
    | 🔍 Actor/Director Search | Scans `cast` column text |
    | 📊 Top Rated | Sorts by `vote_average` |
    | 🎭 Mood Picks | Keyword matching against mood dictionaries |
    | ⚖️ Comparison | Direct cosine similarity lookup between two movies |
    | ❤️ Watchlist | Browser session state persistence |
    | ▶️ Trailers | Auto-generated YouTube search links |
    """)
