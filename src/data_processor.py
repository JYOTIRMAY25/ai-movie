"""
Data processing utilities for the movie recommendation system.
Handles loading, cleaning, and feature engineering for movies data.
"""

import pandas as pd
import numpy as np
from pathlib import Path


def load_movies_data(csv_path: str = None) -> pd.DataFrame:
    """
    Load movies data from CSV file.
    
    Args:
        csv_path: Path to the CSV file. If None, uses default path.
        
    Returns:
        DataFrame with movie data
    """
    if csv_path is None:
        # Try to find the data file
        data_dir = Path(__file__).parent.parent / "data"
        csv_path = data_dir / "movies.csv"
    
    try:
        df = pd.read_csv(csv_path)
        return df
    except FileNotFoundError:
        print(f"Data file not found at {csv_path}")
        return create_sample_movies_data()


def create_sample_movies_data() -> pd.DataFrame:
    """
    Create a sample movies dataset for demonstration.
    
    Returns:
        DataFrame with sample movie data
    """
    movies_data = {
        'id': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        'title': [
            'Interstellar', 'Inception', 'The Martian', 'Gravity', 'Arrival',
            'Ad Astra', 'Dune', 'Oppenheimer', 'The Dark Knight', 'Tenet',
            'Prestige', 'Memento', 'Insomnia', 'Batman Begins', 'Endgame'
        ],
        'genre': [
            'Sci-Fi|Adventure', 'Sci-Fi|Thriller', 'Sci-Fi|Adventure', 'Sci-Fi|Thriller', 'Sci-Fi|Drama',
            'Sci-Fi|Drama', 'Sci-Fi|Adventure', 'Biography|Drama', 'Action|Crime', 'Action|Sci-Fi',
            'Mystery|Thriller', 'Mystery|Thriller', 'Crime|Thriller', 'Action|Adventure', 'Action|Adventure'
        ],
        'overview': [
            "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
            'A thief who steals corporate secrets through dream-sharing technology.',
            'An astronaut must rely on his ingenuity to survive on Mars.',
            'Two astronauts work to survive after debris collides with their space shuttle.',
            'A linguist works with the military to communicate with alien ships.',
            'An astronaut travels to the furthest reaches of space to uncover the truth.',
            'Paul Atreides travels to the dangerous planet Dune to ensure the future of his family.',
            'The story of American scientist J. Robert Oppenheimer and his role in WWII.',
            'When the menace known as Batman emerges from the shadows.',
            "An armed operative must race against time before a company's secrets are stolen.",
            'After a magic trick goes terribly wrong, two stage magicians engage in battle.',
            "A man discovers he has lost his memory and attempts to find his wife's killer.",
            'A detective fights to stay awake to catch a serial killer.',
            'After training with his mentor, Batman begins his fight to free Gotham.',
            'After the devastating events, the Avengers assemble once more.'
        ],
        'rating': [8.6, 8.8, 8.0, 7.7, 7.9, 6.5, 8.0, 8.1, 9.0, 6.6, 8.5, 8.4, 7.2, 8.3, 8.4],
        'year': [2014, 2010, 2015, 2013, 2016, 2019, 2021, 2023, 2008, 2020, 2006, 2000, 2002, 2005, 2019]
    }
    
    return pd.DataFrame(movies_data)


def combine_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Combine relevant features for similarity calculation.
    
    Args:
        df: DataFrame with movie data
        
    Returns:
        DataFrame with combined features column
    """
    df = df.copy()
    
    # Fill NaN values
    df['genre'] = df['genre'].fillna('')
    df['overview'] = df['overview'].fillna('')
    
    # Combine features
    df['combined_features'] = (
        df['genre'] + ' ' +
        df['overview']
    )
    
    return df


def preprocess_movies(df: pd.DataFrame) -> pd.DataFrame:
    """
    Preprocess movies data for recommendation engine.
    
    Args:
        df: Raw movies DataFrame
        
    Returns:
        Preprocessed DataFrame
    """
    df = df.copy()
    
    # Ensure required columns exist
    required_columns = ['title', 'genre', 'overview', 'rating', 'year']
    for col in required_columns:
        if col not in df.columns:
            df[col] = ''
    
    # Combine features
    df = combine_features(df)
    
    return df
