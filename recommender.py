import os
import pickle
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from dataset_builder import build_dataset

MOOD_KEYWORDS = {
    "Thrilling / Action-Packed": ["action", "thriller", "fight", "battle", "explosion", "chase", "war", "spy", "assassin"],
    "Mind-Bending / Cerebral":   ["dream", "simulation", "consciousness", "philosophy", "mystery", "twist", "illusion", "time", "quantum"],
    "Emotional / Heartwarming":  ["family", "love", "friendship", "hope", "redemption", "loss", "inspiring", "father", "sacrifice"],
    "Epic / Adventure":          ["epic", "quest", "fantasy", "space", "exploration", "hero", "journey", "mythic", "kingdom"],
    "Dark / Gritty":             ["crime", "murder", "dark", "corruption", "villain", "noir", "mafia", "revenge", "gothic"],
    "Fun / Light-Hearted":       ["comedy", "animated", "humor", "fun", "family", "kids", "adventure", "animated"],
}

class MovieRecommender:
    def __init__(self):
        self.data_dir = os.path.dirname(os.path.abspath(__file__))
        self.movies_pkl = os.path.join(self.data_dir, "movies.pkl")
        self.similarity_pkl = os.path.join(self.data_dir, "similarity.pkl")

        self.df = self.load_data()
        self.vectorizer = TfidfVectorizer(max_features=5000, stop_words='english', ngram_range=(1, 2))
        self.tfidf_matrix = self.vectorizer.fit_transform(self.df['tags'])
        self.similarity = self.load_or_compute_similarity()

    # ------------------------------------------------------------------
    # Data Loading
    # ------------------------------------------------------------------
    def load_data(self):
        if not os.path.exists(self.movies_pkl):
            print("Movies pickle not found. Building dataset...")
            return build_dataset()
        with open(self.movies_pkl, "rb") as f:
            return pickle.load(f)

    def load_or_compute_similarity(self):
        if os.path.exists(self.similarity_pkl):
            try:
                with open(self.similarity_pkl, "rb") as f:
                    return pickle.load(f)
            except Exception:
                pass
        print("Computing cosine similarity matrix...")
        sim_matrix = cosine_similarity(self.tfidf_matrix)
        with open(self.similarity_pkl, "wb") as f:
            pickle.dump(sim_matrix, f)
        return sim_matrix

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def get_all_titles(self):
        return self.df['title'].tolist()

    def get_all_genres(self):
        all_genres = set()
        for genres_str in self.df['genres'].dropna():
            for g in genres_str.split():
                all_genres.add(g)
        return sorted(list(all_genres))

    def get_all_people(self):
        """Return sorted list of all unique cast/crew names across the dataset."""
        people = set()
        for cast_str in self.df['cast'].dropna():
            for name in cast_str.split(','):
                name = name.strip()
                if name:
                    people.add(name)
        return sorted(list(people))

    def _row_to_dict(self, row, extra=None):
        d = {
            "id":               int(row['id']),
            "title":            row['title'],
            "genres":           row['genres'],
            "overview":         row['overview'],
            "keywords":         row.get('keywords', ''),
            "cast":             row['cast'],
            "vote_average":     float(row['vote_average']),
            "vote_count":       int(row.get('vote_count', 0)),
            "release_date":     row['release_date'],
            "poster_url":       row['poster_url'],
            "match_percentage": 0.0,
            "common_terms":     [],
        }
        if extra:
            d.update(extra)
        return d

    # ------------------------------------------------------------------
    # Core Recommendation
    # ------------------------------------------------------------------
    def recommend(self, movie_title, top_n=5, min_rating=0.0, genre_filter="All"):
        matches = self.df[self.df['title'].str.lower() == movie_title.lower()]
        if matches.empty:
            matches = self.df[self.df['title'].str.lower().str.contains(movie_title.lower(), na=False)]
            if matches.empty:
                return [], f"Movie '{movie_title}' not found in database."

        idx = matches.index[0]
        sim_scores = sorted(enumerate(self.similarity[idx]), key=lambda x: x[1], reverse=True)

        recommendations = []
        for i, score in sim_scores:
            if i == idx:
                continue
            row = self.df.iloc[i]
            if row['vote_average'] < min_rating:
                continue
            if genre_filter != "All" and genre_filter.lower() not in row['genres'].lower():
                continue
            match_pct = min(round(float(score) * 100, 1), 99.9)
            recommendations.append(self._row_to_dict(row, {
                "similarity_score": float(score),
                "match_percentage": match_pct,
                "common_terms":     self.extract_common_terms(idx, i),
            }))
            if len(recommendations) >= top_n:
                break
        return recommendations, None

    def extract_common_terms(self, idx1, idx2):
        feature_names = np.array(self.vectorizer.get_feature_names_out())
        row1 = self.tfidf_matrix[idx1].toarray()[0]
        row2 = self.tfidf_matrix[idx2].toarray()[0]
        common_weights = row1 * row2
        top_indices = common_weights.argsort()[::-1][:4]
        return [feature_names[i] for i in top_indices if common_weights[i] > 0]

    # ------------------------------------------------------------------
    # Multi-Movie Blender
    # ------------------------------------------------------------------
    def blend_recommend(self, movie_titles, top_n=5):
        valid_indices = []
        for title in movie_titles:
            m = self.df[self.df['title'].str.lower() == title.lower()]
            if not m.empty:
                valid_indices.append(m.index[0])
        if not valid_indices:
            return []

        avg_sim = np.mean(self.similarity[valid_indices], axis=0)
        sim_scores = sorted(enumerate(avg_sim), key=lambda x: x[1], reverse=True)

        recommendations = []
        for i, score in sim_scores:
            if i in valid_indices:
                continue
            row = self.df.iloc[i]
            match_pct = min(round(float(score) * 100, 1), 99.9)
            recommendations.append(self._row_to_dict(row, {"match_percentage": match_pct}))
            if len(recommendations) >= top_n:
                break
        return recommendations

    # ------------------------------------------------------------------
    # NEW: Search by Actor / Director
    # ------------------------------------------------------------------
    def search_by_person(self, person_name, top_n=10):
        """Return movies featuring the given actor or director (case-insensitive)."""
        mask = self.df['cast'].str.contains(person_name, case=False, na=False)
        results = self.df[mask].sort_values('vote_average', ascending=False).head(top_n)
        return [self._row_to_dict(results.iloc[i]) for i in range(len(results))]

    # ------------------------------------------------------------------
    # NEW: Top-Rated Movies
    # ------------------------------------------------------------------
    def get_top_rated(self, top_n=10, genre_filter="All", min_votes=1000):
        df = self.df.copy()
        if genre_filter != "All":
            df = df[df['genres'].str.contains(genre_filter, case=False, na=False)]
        if 'vote_count' in df.columns:
            df = df[df['vote_count'] >= min_votes]
        df = df.sort_values('vote_average', ascending=False).head(top_n)
        return [self._row_to_dict(df.iloc[i]) for i in range(len(df))]

    # ------------------------------------------------------------------
    # NEW: Mood-Based Recommendations
    # ------------------------------------------------------------------
    def mood_recommend(self, mood, top_n=6):
        """Filter and rank movies by mood keyword matching."""
        keywords = MOOD_KEYWORDS.get(mood, [])
        if not keywords:
            return []

        scores = []
        for idx, row in self.df.iterrows():
            tags = (row.get('tags', '') or '').lower()
            score = sum(1 for kw in keywords if kw in tags)
            if score > 0:
                scores.append((idx, score, row['vote_average']))

        scores.sort(key=lambda x: (x[1], x[2]), reverse=True)
        results = []
        for idx, mood_score, _ in scores[:top_n]:
            row = self.df.iloc[idx]
            results.append(self._row_to_dict(row, {"mood_score": mood_score}))
        return results

    def get_mood_list(self):
        return list(MOOD_KEYWORDS.keys())

    # ------------------------------------------------------------------
    # NEW: Movie Comparison
    # ------------------------------------------------------------------
    def compare_movies(self, title_a, title_b):
        """Return side-by-side detail dicts for two movies + similarity score."""
        ma = self.df[self.df['title'].str.lower() == title_a.lower()]
        mb = self.df[self.df['title'].str.lower() == title_b.lower()]
        if ma.empty or mb.empty:
            return None, None, None

        idx_a, idx_b = ma.index[0], mb.index[0]
        sim_score = round(float(self.similarity[idx_a][idx_b]) * 100, 1)
        common = self.extract_common_terms(idx_a, idx_b)
        return (
            self._row_to_dict(self.df.iloc[idx_a]),
            self._row_to_dict(self.df.iloc[idx_b]),
            {"similarity": sim_score, "common_terms": common},
        )


if __name__ == "__main__":
    rec = MovieRecommender()
    print("=== Single Recommend: Interstellar ===")
    recs, err = rec.recommend("Interstellar", top_n=3)
    for r in recs:
        print(f"  {r['title']} — {r['match_percentage']}% | {r['common_terms']}")

    print("\n=== Top Rated ===")
    for r in rec.get_top_rated(top_n=3):
        print(f"  {r['title']} — {r['vote_average']}")

    print("\n=== Mood: Mind-Bending ===")
    for r in rec.mood_recommend("Mind-Bending / Cerebral", top_n=3):
        print(f"  {r['title']}")

    print("\n=== Compare: Inception vs Interstellar ===")
    a, b, info = rec.compare_movies("Inception", "Interstellar")
    print(f"  Similarity: {info['similarity']}% | Common: {info['common_terms']}")
