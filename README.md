# 🎬 AI-Based Movie Recommendation System

A content-based movie recommendation engine built with Python, using TF-IDF vectorization and cosine similarity to find movies similar to user preferences.

## 🎯 Project Overview

**Input:** User selects a movie they like

**Process:**
```
Movie Selection
    ↓
Feature Extraction (Genre + Overview)
    ↓
TF-IDF Vectorization
    ↓
Cosine Similarity Calculation
    ↓
Rank Similar Movies
    ↓
Display Top 5 Recommendations
```

**Output:** List of 5 recommended movies with ratings, genres, and match scores

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip or conda

### Installation

1. **Clone or navigate to the project:**
   ```bash
   cd d:\moive
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

Start the Streamlit web interface:
```bash
streamlit run app.py
```

The app will open in your browser at `http://localhost:8501`

## 📂 Project Structure

```
moive/
├── app.py                    # Main Streamlit application
├── requirements.txt          # Project dependencies
├── README.md                 # This file
├── data/                     # Data directory (for CSV files)
│   └── movies.csv           # (Optional) Movie dataset
└── src/
    ├── __init__.py
    ├── data_processor.py     # Data loading and preprocessing
    └── recommendation_engine.py  # ML recommendation logic
```

## 🛠️ Technology Stack

| Component | Technology |
|-----------|-----------|
| Language | Python 3.8+ |
| Web Framework | Streamlit |
| Data Processing | Pandas |
| ML/Vectorization | Scikit-learn |
| Numerical Computing | NumPy |
| HTTP Requests | Requests |
| Image Processing | Pillow |

## 📊 How the Recommendation Engine Works

### 1. **Feature Combination**
The engine combines multiple movie features:
- Genre tags
- Plot overview/synopsis
- (Optional) Cast, keywords, production company

### 2. **Text Vectorization (TF-IDF)**
- Converts text to numerical vectors
- **TF (Term Frequency):** How often a word appears in a document
- **IDF (Inverse Document Frequency):** Importance of a word across all documents
- Result: Each movie becomes a numerical vector

### 3. **Similarity Calculation**
- Uses **Cosine Similarity** to compare vectors
- Range: 0 (no similarity) to 1 (identical)
- Formula: `cos(θ) = (A · B) / (||A|| × ||B||)`

### 4. **Ranking & Recommendation**
- Sorts movies by similarity score (descending)
- Excludes the input movie itself
- Returns top N recommendations (default: 5)

## 🎮 User Interface Features

### Tab 1: Get Recommendations
- Select a movie from dropdown
- Choose number of recommendations (1-10)
- View:
  - Original movie details (rating, year, genre)
  - List of similar movies
  - Match percentage for each recommendation
  - Movie synopses (expandable)

### Tab 2: Browse Movies
- View all movies in database as table
- Sort by rating, year, or title
- Database statistics (total count, average rating, etc.)

## 📈 Sample Dataset

The system includes 15 curated movies by default:
- **Interstellar** (Sci-Fi/Adventure)
- **Inception** (Sci-Fi/Thriller)
- **The Martian** (Sci-Fi/Adventure)
- **Gravity** (Sci-Fi/Thriller)
- **The Dark Knight** (Action/Crime)
- ...and 10 more

### Loading Custom Data

To use your own movie dataset:

1. Create a CSV file with columns: `id`, `title`, `genre`, `overview`, `rating`, `year`
2. Place it in the `data/` folder
3. Modify `data_processor.py` to load your CSV

```python
# In load_movies_data()
df = pd.read_csv('data/your_movies.csv')
```

## 🧠 Machine Learning Concepts

This project is perfect for learning:
- ✅ Feature engineering
- ✅ Text vectorization (TF-IDF)
- ✅ Similarity metrics (Cosine similarity)
- ✅ Content-based filtering
- ✅ Pandas data manipulation
- ✅ Scikit-learn usage

**No deep learning required!** - Great for beginners.

## 🔧 Customization

### Adjust Recommendation Sensitivity

In `recommendation_engine.py`, modify TF-IDF parameters:
```python
tfidf = TfidfVectorizer(
    max_features=5000,      # More features = more detail
    min_df=1,               # Minimum document frequency
    max_df=0.8,            # Maximum document frequency
)
```

### Change UI Colors

In `app.py`, update CSS gradients:
```python
st.markdown("""
    <style>
    .movie-card {
        background: linear-gradient(135deg, #YOUR_COLOR_1, #YOUR_COLOR_2);
    }
    </style>
""", unsafe_allow_html=True)
```

## 📝 Example Usage

1. **Run the app:**
   ```bash
   streamlit run app.py
   ```

2. **Select a movie:** "Interstellar"

3. **Click "Get Recommendations"**

4. **See results:**
   ```
   1. Inception - 95% Match
   2. The Martian - 88% Match
   3. Arrival - 82% Match
   4. Ad Astra - 79% Match
   5. Gravity - 76% Match
   ```

## 🚀 Future Enhancements

- [ ] Add movie posters from TMDB/OMDB API
- [ ] Collaborative filtering (user-based recommendations)
- [ ] Hybrid recommendations (content + collaborative)
- [ ] User preference tracking
- [ ] Movie ratings aggregation
- [ ] Advanced filtering by genres/years
- [ ] Recommendation explanation (why similar?)
- [ ] Performance optimization for large datasets

## 📚 Learning Resources

- [Scikit-learn TF-IDF Documentation](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html)
- [Cosine Similarity Explanation](https://en.wikipedia.org/wiki/Cosine_similarity)
- [Streamlit Documentation](https://docs.streamlit.io/)
- [Content-Based Filtering](https://en.wikipedia.org/wiki/Collaborative_filtering#Content-based_filtering)

## 📄 License

This project is open source and available for educational purposes.

## 💡 Notes

- The sample dataset includes ~15 movies. For production use, integrate with TMDB or OMDB APIs
- TF-IDF works best with 100+ movies
- Cosine similarity handles sparse vectors efficiently
- Streamlit caches the recommendation engine for fast performance

---

**Built with ❤️ for learning content-based recommendation systems**
