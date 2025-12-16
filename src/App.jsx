import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// --- CONFIGURATION ---
// 1. API KEY: Uses the environment variable if available, otherwise falls back to the hardcoded key.
const API_KEY = import.meta.env.VITE_GNEWS_KEY || "c96288f39eb6e6a4a6ca641da8973572";

// 2. BASE URL LOGIC: 
// If running on Localhost, use the full URL directly.
// If running on Netlify (Production), use the '/api' proxy to avoid CORS errors.
const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const GNEWS_BASE_URL = isLocal 
  ? "https://gnews.io/api/v4/top-headlines" 
  : "/api/top-headlines";

function App() {
  const [articles, setArticles] = useState([])
  const [category, setCategory] = useState("general")
  const [view, setView] = useState("home") 
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load Saved Articles from Local Storage safely
  const [saved, setSaved] = useState(() => {
    try {
      const localData = localStorage.getItem('mySavedNews')
      return localData ? JSON.parse(localData) : []
    } catch (e) {
      console.error("Error parsing saved news:", e);
      return [];
    }
  })

  // --- EFFECT: FETCH NEWS ---
  useEffect(() => {
    const fetchNews = async () => {
      if (view === 'favorites') return; 

      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(
          `${GNEWS_BASE_URL}?category=${category}&lang=en&apikey=${API_KEY}&max=15`
        )
        setArticles(response.data.articles)
      } catch (err) {
        console.error("Fetch error:", err)
        setError("Could not load news. Check API limits or internet connection.")
      } finally {
        setLoading(false);
      }
    }
    fetchNews()
  }, [category, view])

  // --- EFFECT: SAVE PERSISTENCE ---
  useEffect(() => {
    localStorage.setItem('mySavedNews', JSON.stringify(saved))
  }, [saved])

  // --- HELPER: TOGGLE SAVE ---
  const toggleSave = (article) => {
    const isAlreadySaved = saved.some(item => item.title === article.title)
    if (isAlreadySaved) {
      setSaved(saved.filter(item => item.title !== article.title))
    } else {
      setSaved([...saved, article])
    }
  }

  // --- RENDER ---
  return (
    <div className="app-container">
      {/* HEADER */}
      <header className="app-header">
        <div className="header-content">
          <h1>🗞️ The Daily Feed</h1>
          <nav className="nav-buttons">
            <button 
              className={view === 'home' ? 'nav-btn active' : 'nav-btn'} 
              onClick={() => setView("home")}>
              🏠 Home
            </button>
            <button 
              className={view === 'favorites' ? 'nav-btn active' : 'nav-btn'} 
              onClick={() => setView("favorites")}>
              ❤️ Saved <span className="badge">{saved.length}</span>
            </button>
          </nav>
        </div>

        {/* CATEGORY FILTERS */}
        {view === 'home' && (
          <div className="category-scroll">
            <div className="filters">
              {['general', 'technology', 'business', 'science', 'health', 'sports', 'entertainment'].map(cat => (
                <button 
                  key={cat}
                  className={category === cat ? 'filter-btn active' : 'filter-btn'}
                  onClick={() => setCategory(cat)}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT GRID */}
      <main className="news-grid">
        
        {/* Loading State */}
        {loading && <div className="status-msg">Loading latest headlines...</div>}
        
        {/* Error State */}
        {error && <div className="status-msg error">{error}</div>}

        {/* Empty Favorites State */}
        {(view === 'favorites' && saved.length === 0) && (
          <div className="empty-state">
             <h3>No saved articles.</h3>
             <p>Bookmark articles to read them here later!</p>
          </div>
        )}

        {/* ARTICLE LIST */}
        {(view === 'home' ? articles : saved).map((article, index) => {
          // Skip invalid articles
          if (!article.image) return null 
          
          const isSaved = saved.some(item => item.title === article.title)

          return (
            <div key={index} className="news-card">
              <div className="image-container">
                 {/* ⚡ LAZY LOADING APPLIED HERE */}
                 <img 
                    src={article.image} 
                    alt={article.title} 
                    loading="lazy"      /* Only load when scrolled into view */
                    decoding="async"    /* Decode image off the main thread */
                 />
                 <span className="source-tag">{article.source.name}</span>
              </div>
              
              <div className="card-content">
                <h3 title={article.title}>{article.title}</h3>
                
                <div className="card-actions">
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="read-more">
                    Read Story →
                  </a>
                  <button 
                    className={`save-btn ${isSaved ? 'saved' : ''}`}
                    onClick={() => toggleSave(article)}
                  >
                    {isSaved ? "❤️ Saved" : "🤍 Save"}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </main>
    </div>
  )
}

export default App