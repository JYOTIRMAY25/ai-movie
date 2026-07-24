#!/bin/bash
# Movie Recommendation System - Quick Launch Script

echo ""
echo "================================================"
echo "  🎬 Movie Recommendation System - Launcher"
echo "================================================"
echo ""

# Check if Python is available
if ! command -v python &> /dev/null; then
    echo "ERROR: Python is not installed"
    exit 1
fi

echo "✓ Python found"
echo ""
echo "Starting Streamlit application..."
echo ""
echo "NOTE: The app will open in your browser at:"
echo "      http://localhost:8501"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Run Streamlit
python -m streamlit run app.py
