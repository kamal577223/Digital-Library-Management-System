import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; // 1. Import useLocation
import { AuthContext } from '../App';
import { BookMarked } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const location = useLocation(); // 2. Get current page location
  
  // 3. State to track if the user has scrolled
  const [isScrolled, setIsScrolled] = useState(false);

  // 4. Check if we are on the landing page
  const onLandingPage = location.pathname === '/';

  // 5. Add a scroll event listener
  useEffect(() => {
    // Only add this effect if we are on the landing page
    if (onLandingPage) {
      const handleScroll = () => {
        // Set state to true if scrolled more than 50px, else false
        setIsScrolled(window.scrollY > 50);
      };
      
      window.addEventListener('scroll', handleScroll);
      
      // Cleanup function to remove the listener
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }
  }, [onLandingPage]); // Re-run this effect if the page changes

  // 6. Determine the correct CSS class for the navbar
  let navbarClass = 'navbar-base '; // Base class
  if (isAuthenticated) {
    navbarClass += 'navbar-solid'; // Logged-in users always get solid bar
  } else {
    // Logged-out users (on landing page) get the scroll effect
    navbarClass += isScrolled ? 'navbar-scrolled' : 'navbar-transparent';
  }

  return (
    <nav className={navbarClass}> {/* 7. Apply the dynamic class */}
      
      {/* --- Logo / Home Link --- */}
      <Link 
        to={isAuthenticated ? "/home" : "/"} 
        className="nav-logo"
      >
        <BookMarked />
        Digital Library
      </Link>
      
      {/* --- Links --- */}
      <div>
        {isAuthenticated ? (
          // --- LOGGED-IN LINKS ---
          <>
            <Link to="/home" className="nav-link">HOME</Link>
            <Link to="/authors" className="nav-link">AUTHOR</Link>
            <Link to="/publishers" className="nav-link">PUBLICATIONS</Link>

            {user.role === 'admin' && (
              <Link to="/admin-dashboard" className="nav-link">ADMIN</Link>
            )}
            
            {user.role === 'user' && (
              <Link to="/my-books" className="nav-link">MY BOOKS</Link>
            )}

            <span className="nav-user-greeting" style={{ margin: '0 15px' }}>
              Hello, {user.username}
            </span>
            <button 
              onClick={logout} 
              className="nav-button nav-logout-button"
            >
              Logout
            </button>
          </>
        ) : (
          // --- LOGGED-OUT (PUBLIC) LINKS ---
          <div>
            <Link 
              to="/login" 
              className="nav-button nav-button-secondary"
              style={{ marginRight: '10px' }}
            >
              Login
            </Link>
            <Link 
              to="/signup" 
              className="nav-button nav-button-primary"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
