"""
Movie Recommendation Engine using Content-Based Filtering.
Uses TF-IDF vectorization and cosine similarity to find similar movies.
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class MovieRecommendationEngine:
    """
    Content-based movie recommendation engine.
    Uses TF-IDF and cosine similarity to find similar movies.
    """
    
    def __init__(self, movies_df: pd.DataFrame):
        """
        Initialize the recommendation engine.
        
        Args:
            movies_df: DataFrame with movie data including 'combined_features' column
        """
        self.movies_df = movies_df.reset_index(drop=True)
        self.tfidf_matrix = None
        self.similarity_matrix = None
        self._build_similarity_matrix()
    
    def _build_similarity_matrix(self):
        """Build TF-IDF matrix and calculate cosine similarity between all movies."""
        # Create TF-IDF vectorizer
        tfidf = TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            lowercase=True,
            min_df=1,
            max_df=0.8
        )
        
        # Fit and transform the combined features
        self.tfidf_matrix = tfidf.fit_transform(
            self.movies_df['combined_features'].astype(str)
        )
        
        # Calculate cosine similarity matrix
        self.similarity_matrix = cosine_similarity(self.tfidf_matrix)
    
    def get_recommendations(self, movie_title: str, top_n: int = 5) -> pd.DataFrame:
        """
        Get movie recommendations based on a given movie.
        
        Args:
            movie_title: Title of the movie to find recommendations for
            top_n: Number of recommendations to return (default: 5)
            
        Returns:
            DataFrame with recommended movies
        """
        # Find the movie index
        matching_indices = self.movies_df[
            self.movies_df['title'].str.lower() == movie_title.lower()
        ].index
        
        if len(matching_indices) == 0:
            return pd.DataFrame()  # Return empty DataFrame if movie not found
        
        movie_idx = matching_indices[0]
        
        # Get similarity scores for this movie
        similarity_scores = self.similarity_matrix[movie_idx]
        
        # Get top similar movies (excluding the movie itself)
        similar_indices = np.argsort(similarity_scores)[::-1][1:top_n+1]
        
        # Build recommendation DataFrame
        recommendations = self.movies_df.iloc[similar_indices].copy()
        recommendations['similarity_score'] = similarity_scores[similar_indices]
        
        return recommendations[['title', 'genre', 'rating', 'year', 'overview', 'similarity_score']]
    
    def get_all_movies(self) -> list:
        """
        Get list of all movies in the database.
        
        Returns:
            List of movie titles
        """
        return self.movies_df['title'].tolist()
