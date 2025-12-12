import { useState, useEffect } from 'react'
import axios from 'axios'
import { requestPermission, onMessageListener } from './firebase'
import './App.css'

// 1. New GNews API Key and Base URL
const GNEWS_API_KEY = "c96288f39eb6e6a4a6ca641da8973572";
const GNEWS_BASE_URL = `/api/top-headlines`;

function App() {
  // 1. STATE: Holds the news articles
  const [articles, setArticles] = useState([])
  
  // NOTE: GNews categories are different. Changed to 'general' as a starting point.
  const [category, setCategory] = useState("general") 
  
  // 2. STATE: Holds saved articles (Loads from browser memory)
  const [saved, setSaved] = useState(() => {
    const localData = localStorage.getItem('mySavedNews')
    return localData ? JSON.parse(localData) : []
  })

  // 3. STATE: Toggles between 'Home' and 'Saved' view
  const [view, setView] = useState("home") 

  // --- EFFECT 1: NOTIFICATIONS (No change needed) ---
  useEffect(() => {
    requestPermission(); // Ask user for permission

    onMessageListener().then((payload) => {
      console.log("Message received: ", payload);
      alert(`🔔 New Notification: ${payload.notification.title}`);
    });
  }, []);

  // ---------------------------------------------------------------------
  // --- EFFECT 2: FETCH NEWS (UPDATED FOR GNEWS) ---
  // ---------------------------------------------------------------------
  useEffect(() => {
    const fetchNews = async () => {
      try {
        // ⚠️ CHANGE 1: Switched from NewsAPI URL to GNews URL and parameters
        const response = await axios.get(
          `${GNEWS_BASE_URL}?category=${category}&lang=en&apikey=${GNEWS_API_KEY}&max=15` // max=15 to get a decent number
        )
        
        // GNews uses 'articles', so setArticles should still work!
        setArticles(response.data.articles) 
      } catch (error) {
        console.error("Error fetching news:", error)
        alert(`Error: Could not fetch news. Check GNews limits (100 daily). Details: ${error.message}`);
      }
    }
    fetchNews()
  }, [category])

  // --- EFFECT 3: SAVE TO LOCAL STORAGE (No change needed) ---
  useEffect(() => {
    localStorage.setItem('mySavedNews', JSON.stringify(saved))
  }, [saved])

  // --- HELPER: ADD/REMOVE SAVED (No change needed) ---
  const toggleSave = (article) => {
    const isAlreadySaved = saved.some(item => item.title === article.title)
    if (isAlreadySaved) {
      setSaved(saved.filter(item => item.title !== article.title))
    } else {
      setSaved([...saved, article])
    }
  }

  return (
    <div className="app-container">
      <header>
        <h1>🗞️ The Good News Feed</h1>
        
        {/* Navigation Buttons */}
        <div className="nav-buttons">
            <button 
              className={view === 'home' ? 'active' : ''} 
              onClick={() => setView("home")}>
              🏠 Home
            </button>
            <button 
              className={view === 'favorites' ? 'active' : ''} 
              onClick={() => setView("favorites")}>
              ❤️ Saved ({saved.length})
            </button>
        </div>

        {/* Categories (Updated Categories for GNews) */}
        {view === 'home' && (
          <div className="filters">
            {/* ⚠️ CHANGE 2: GNews uses different category names */}
            <button onClick={() => setCategory("science")}>Science</button>
            <button onClick={() => setCategory("health")}>Health</button>
            <button onClick={() => setCategory("technology")}>Technology</button>
            <button onClick={() => setCategory("business")}>Business</button>
            <button onClick={() => setCategory("sports")}>Sports</button>
          </div>
        )}
      </header>

      {/* News Grid */}
      <div className="news-grid">
        {(view === 'home' ? articles : saved).map((article, index) => {
          
          // ⚠️ CHANGE 3: Switched from 'article.urlToImage' to 'article.image'
          if (!article.image) return null 
          
          const isSaved = saved.some(item => item.title === article.title)

          return (
            <div key={index} className="news-card">
              {/* ⚠️ CHANGE 3: Image source must use the new field name */}
              <img src={article.image} alt="News" /> 
              <div className="card-content">
                <h3>{article.title}</h3>
                <button 
                  className="save-btn"
                  onClick={() => toggleSave(article)}
                  style={{ backgroundColor: isSaved ? '#e74c3c' : '#bdc3c7', color: 'white' }}
                >
                  {isSaved ? "Remove ❤️" : "Save 🤍"}
                </button>
                <a href={article.url} target="_blank" rel="noopener noreferrer">Read More</a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default App