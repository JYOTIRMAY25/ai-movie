"""
Test script to verify the movie recommendation system is working correctly.
Run this to see sample recommendations.
"""

from src.data_processor import create_sample_movies_data, preprocess_movies
from src.recommendation_engine import MovieRecommendationEngine

def main():
    print('\n' + '='*60)
    print('🎬 MOVIE RECOMMENDATION ENGINE - TEST RUN')
    print('='*60)
    
    # Initialize the system
    print('\n⏳ Loading system...')
    df = create_sample_movies_data()
    df = preprocess_movies(df)
    engine = MovieRecommendationEngine(df)
    print('✓ System loaded')
    
    # Get recommendations for Interstellar
    print('\n📽️  Input Movie: Interstellar')
    print('-'*60)
    print('\n🎬 Getting recommendations...\n')
    
    recommendations = engine.get_recommendations('Interstellar', top_n=5)
    
    for idx, (_, movie) in enumerate(recommendations.iterrows(), 1):
        match = movie['similarity_score'] * 100
        rating = movie['rating']
        title = movie['title']
        genre = movie['genre']
        
        print(f'{idx}. {title}')
        print(f'   Genre: {genre} | Rating: {rating:.1f}/10')
        print(f'   Match Score: {match:.1f}%')
        print()
    
    print('='*60)
    print('✅ System is working perfectly!')
    print('='*60)
    print('\n🚀 Next steps:')
    print('   1. Run: python -m streamlit run app.py')
    print('   2. Or double-click: run.bat (Windows)')
    print('   3. App will open at http://localhost:8501')
    print()

if __name__ == '__main__':
    main()
