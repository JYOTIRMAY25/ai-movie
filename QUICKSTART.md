# Movie Recommendation System - Usage Guide

## Quick Start Commands

### 1. Set up virtual environment
```bash
cd d:\moive
python -m venv venv
venv\Scripts\activate
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the application
```bash
streamlit run app.py
```

## File Descriptions

### `app.py`
Main Streamlit application with web interface.
- Two tabs: "Get Recommendations" and "Browse Movies"
- Interactive movie selection
- Display recommendations with similarity scores
- Database statistics

### `src/recommendation_engine.py`
Core ML engine for finding similar movies.
- `MovieRecommendationEngine` class
- TF-IDF vectorization
- Cosine similarity calculation
- `get_recommendations()` method returns top N similar movies

### `src/data_processor.py`
Utilities for data handling.
- `load_movies_data()` - loads CSV file
- `create_sample_movies_data()` - generates demo dataset
- `preprocess_movies()` - combines features for similarity calculation

### `requirements.txt`
Python dependencies with pinned versions.

### `data/`
Directory for storing movie datasets (CSV format).

## Feature Overview

### Get Recommendations
1. Select a movie from the dropdown
2. Choose how many recommendations (1-10)
3. Click "Get Recommendations"
4. View:
   - Original movie details
   - List of similar movies
   - Match percentage (similarity score)
   - Movie synopses

### Browse Movies
- View all movies in table format
- See statistics (total count, average rating, etc.)
- Sort by clicking column headers

## How Recommendations Work

```
Input Movie: "Interstellar"
          ↓
Extract Features: Genre + Overview
          ↓
Convert to TF-IDF Vectors
          ↓
Calculate Cosine Similarity with all other movies
          ↓
Sort by similarity score (highest first)
          ↓
Return Top 5 with match percentages
```

## Similarity Score Explanation

- **100% Match:** Identical content (only the same movie)
- **80-95% Match:** Very similar movies (same genre, similar plot)
- **60-80% Match:** Similar movies with some differences
- **Below 60%:** Less similar but still related

## Customization

### Adding Your Own Movie Data

Create a CSV file with these columns:
```
id,title,genre,overview,rating,year
1,Your Movie,Sci-Fi|Action,Your plot description,8.5,2023
```

Then modify `src/data_processor.py` line 25:
```python
df = pd.read_csv('data/your_movies.csv')
```

### Changing Number of Recommendations

In `app.py`, find the slider and modify:
```python
num_recommendations = st.slider(
    "Number of recommendations:",
    min_value=1,
    max_value=15,  # Change this value
    value=5
)
```

## Troubleshooting

### Issue: "Movie not found"
- Ensure the exact movie title is in the database
- Check spelling carefully (case-insensitive but must match)

### Issue: Slow performance
- The first run builds the TF-IDF matrix (cached after)
- Subsequent requests are instant
- For large datasets (10k+ movies), consider sampling

### Issue: Module not found errors
- Ensure you're in the virtual environment: `venv\Scripts\activate`
- Reinstall dependencies: `pip install -r requirements.txt`

## Technical Details

### TF-IDF Parameters
- `max_features`: 5000 (vocabulary size)
- `stop_words`: 'english' (removes common words)
- `min_df`: 1 (appears in at least 1 document)
- `max_df`: 0.8 (appears in at most 80% of documents)

### Similarity Calculation
- Algorithm: Cosine Similarity (measures angle between vectors)
- Range: 0 to 1 (1 = identical)
- Fast and efficient for sparse vectors

## Performance Tips

1. **First load is slower** - TF-IDF matrix is built once and cached
2. **Recommendations are instant** - Similarity matrix lookup is O(n)
3. **For 100+ movies** - Consider using database instead of CSV

## Next Steps

1. Try different movies and observe patterns
2. Add your own dataset
3. Explore Scikit-learn documentation for advanced features
4. Consider adding collaborative filtering for hybrid recommendations

Enjoy! 🎬
