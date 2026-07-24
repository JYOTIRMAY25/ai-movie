"""
Movie Recommendation System - Streamlit Web Interface
A content-based recommendation engine using TF-IDF and cosine similarity.
"""

import streamlit as st
import pandas as pd
from src.data_processor import create_sample_movies_data, preprocess_movies
from src.recommendation_engine import MovieRecommendationEngine


# Page configuration
st.set_page_config(
    page_title="🎬 Movie Recommender",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
    <style>
    .main {
        padding: 20px;
    }
    .movie-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 20px;
        border-radius: 10px;
        color: white;
        margin: 10px 0;
    }
    .rating {
        background-color: #FFD700;
        color: black;
        padding: 5px 10px;
        border-radius: 5px;
        font-weight: bold;
        display: inline-block;
    }
    </style>
""", unsafe_allow_html=True)

# Initialize session state
@st.cache_resource
def load_recommendation_engine():
    """Load and cache the recommendation engine."""
    # Load movies data
    movies_df = create_sample_movies_data()
    movies_df = preprocess_movies(movies_df)
    
    # Initialize engine
    engine = MovieRecommendationEngine(movies_df)
    return engine, movies_df


# Load the engine
engine, movies_df = load_recommendation_engine()

# Header
st.title("🎬 AI-Based Movie Recommendation System")
st.markdown("*Discover movies similar to your favorites using content-based filtering*")

# Sidebar
with st.sidebar:
    st.header("About")
    st.markdown("""
    ### How it works:
    1. **Select a movie** you like
    2. **Get recommendations** based on genre, plot, and other features
    3. **View details** including ratings and descriptions
    
    ### Technology:
    - 🐍 Python
    - 🔬 Scikit-learn (TF-IDF, Cosine Similarity)
    - 🐼 Pandas (Data Processing)
    - 🎨 Streamlit (Web Interface)
    """)
    
    st.divider()
    st.markdown("**Total Movies in Database:** " + str(len(movies_df)))

# Main content
tab1, tab2 = st.tabs(["🎯 Get Recommendations", "📊 Browse Movies"])

with tab1:
    st.subheader("Select a Movie")
    
    # Movie selection
    movie_list = engine.get_all_movies()
    selected_movie = st.selectbox(
        "Choose a movie you like:",
        options=movie_list,
        index=0,
        help="Select a movie to get similar recommendations"
    )
    
    # Number of recommendations
    num_recommendations = st.slider(
        "Number of recommendations:",
        min_value=1,
        max_value=10,
        value=5
    )
    
    # Get recommendations button
    if st.button("🔍 Get Recommendations", use_container_width=True):
        with st.spinner("Finding similar movies..."):
            recommendations = engine.get_recommendations(
                selected_movie,
                top_n=num_recommendations
            )
        
        if recommendations.empty:
            st.error(f"❌ Movie '{selected_movie}' not found in database!")
        else:
            # Display original movie info
            st.markdown("### 📽️ Your Selected Movie")
            original_movie = movies_df[
                movies_df['title'].str.lower() == selected_movie.lower()
            ].iloc[0]
            
            col1, col2, col3 = st.columns(3)
            with col1:
                st.metric("Rating", f"{original_movie['rating']}/10")
            with col2:
                st.metric("Year", original_movie['year'])
            with col3:
                st.metric("Genre", original_movie['genre'])
            
            st.write(original_movie['overview'])
            st.divider()
            
            # Display recommendations
            st.markdown("### 🎬 Recommended Movies")
            
            for idx, (_, movie) in enumerate(recommendations.iterrows(), 1):
                with st.container(border=True):
                    col1, col2 = st.columns([3, 1])
                    
                    with col1:
                        st.markdown(f"**{idx}. {movie['title']}**")
                        st.caption(f"📅 {int(movie['year'])} | 🎭 {movie['genre']}")
                        
                        # Rating
                        rating_val = movie['rating']
                        similarity = movie['similarity_score']
                        
                        col_rating, col_similarity = st.columns(2)
                        with col_rating:
                            st.metric("Rating", f"{rating_val:.1f}/10")
                        with col_similarity:
                            st.metric("Match Score", f"{similarity*100:.1f}%")
                        
                        # Overview
                        with st.expander("View Synopsis"):
                            st.write(movie['overview'])
                    
                    with col2:
                        # Similarity badge
                        st.markdown(f"""
                            <div style='text-align: center; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                            border-radius: 10px; color: white;'>
                            <h3>{similarity*100:.0f}%</h3>
                            <p>Match</p>
                            </div>
                        """, unsafe_allow_html=True)


with tab2:
    st.subheader("All Movies in Database")
    
    # Display as table
    display_cols = ['title', 'genre', 'rating', 'year']
    st.dataframe(
        movies_df[display_cols].sort_values('rating', ascending=False),
        use_container_width=True,
        hide_index=True
    )
    
    # Statistics
    st.divider()
    st.subheader("📊 Database Statistics")
    
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        st.metric("Total Movies", len(movies_df))
    with col2:
        st.metric("Avg Rating", f"{movies_df['rating'].mean():.2f}")
    with col3:
        st.metric("Highest Rated", f"{movies_df['rating'].max():.1f}")
    with col4:
        st.metric("Latest Year", int(movies_df['year'].max()))

# Footer
st.divider()
st.markdown("""
    <div style='text-align: center; color: gray; font-size: 12px;'>
    Built with Python, Streamlit, and Scikit-learn | Content-Based Recommendation Engine
    </div>
""", unsafe_allow_html=True)
