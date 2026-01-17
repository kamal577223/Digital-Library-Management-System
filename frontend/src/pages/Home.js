import React, { useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import { motion } from 'framer-motion';

// --- This is a "debounce" hook ---
// It's a custom hook that waits for the user to stop typing
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    // Cleanup the timeout on every new keystroke
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const Home = () => {
    const { user, token } = useContext(AuthContext); 
    const [books, setBooks] = useState([]); // Main list of books
    const [message, setMessage] = useState('');
    
    // --- State for Live Search ---
    const [searchTerm, setSearchTerm] = useState('');
    const [liveSearchResults, setLiveSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // Use the debounced search term for the API call
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const fetchBooks = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/books', {
                headers: { 'x-auth-token': token }
            });
            setBooks(res.data);
        } catch (err) {
            console.error(err);
        }
    }, [token]);

    // Initial load of all books
    useEffect(() => {
        if (token) {
            fetchBooks();
        }
    }, [token, fetchBooks]); 

    // --- useEffect for Live Search ---
    // This runs every time the *debounced* search term changes
    useEffect(() => {
        const searchLive = async () => {
            if (debouncedSearchTerm) {
                setIsLoading(true);
                try {
                    const res = await axios.get(`http://localhost:5000/api/books/search?q=${debouncedSearchTerm}`, {
                        headers: { 'x-auth-token': token }
                    });
                    // Show top 5 results
                    setLiveSearchResults(res.data.slice(0, 5)); 
                } catch (err) {
                    console.error(err);
                }
                setIsLoading(false);
            } else {
                setLiveSearchResults([]); // Clear dropdown if search is empty
            }
        };
        searchLive();
    }, [debouncedSearchTerm, token]);

    const handleBorrow = async (book_id) => {
        try {
            const res = await axios.post(`http://localhost:5000/api/books/borrow/${book_id}`, {}, {
                headers: { 'x-auth-token': token }
            });
            setMessage(`✅ ${res.data.msg}`);
            // After borrowing, refresh the list
            if (searchTerm) {
                // If we're in a search, re-run the search
                handleSearchSubmit(new Event('submit')); // Re-submit search form
            } else {
                // Otherwise, fetch all books
                fetchBooks();
            }
        } catch (err) {
            setMessage(`❌ Error: ${err.response.data.msg || 'Could not borrow book.'}`);
        }
    };

    // --- Handle "Search" button click ---
    // This sets the *main table* to the search results
    const handleSearchSubmit = async (e) => {
        e.preventDefault(); // Stop page reload
        if (!searchTerm) {
            fetchBooks(); // If search is empty, show all books
            return;
        }
        setMessage('');
        try {
            const res = await axios.get(`http://localhost:5000/api/books/search?q=${searchTerm}`, {
                headers: { 'x-auth-token': token }
            });
            setBooks(res.data); // Set the main table to the full search results
            setLiveSearchResults([]); // Close the dropdown
        } catch (err) {
            setMessage('❌ Error during search.');
        }
    };

    // --- Handle "Clear" button click ---
    const handleClearSearch = () => {
        setSearchTerm('');
        setLiveSearchResults([]);
        fetchBooks(); // Fetch all books again
    };

    // --- Handle clicking on a dropdown item ---
    const handleDropdownClick = (book) => {
        setSearchTerm(book.TITLE); // Set search bar to the book's title
        setBooks([book]); // Set the main table to *only* this book
        setLiveSearchResults([]); // Close the dropdown
    };

    if (!user) {
        return <div className="container">Loading...</div>;
    }

    return (
        <div className="container"> 
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
            >
                <div className="neumorphic-card">
                    <h2>Welcome, {user.username}!</h2>
                    {message && <div style={{ color: message.startsWith('✅') ? 'green' : 'red', margin: '10px 0' }}>{message}</div>}
                </div>
                
                {/* --- New Sketchy Search Bar --- */}
                <h3 style={{marginTop: '30px', fontFamily: "'Permanent Marker', cursive"}}>Search Books</h3>
                
                {/* We wrap the form and dropdown in a relative container */}
                <div style={{ position: 'relative' }}>
                    <form className="sketchy-search-container" onSubmit={handleSearchSubmit}>
                        <div className="sketchy-input-wrapper">
                            <input 
                                type="text" 
                                placeholder="Search by title, author, or publisher..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="sketchy-input" 
                            />
                        </div>
                        <button type="submit" className="sketchy-button">Search</button>
                        {searchTerm && ( 
                            <button 
                                type="button"
                                onClick={handleClearSearch} 
                                className="sketchy-clear-button"
                            >
                                Clear
                            </button>
                        )}
                    </form>

                    {/* Live Search Results Dropdown */}
                    {liveSearchResults.length > 0 && (
                        <div className="search-results-dropdown">
                            {liveSearchResults.map(book => (
                                <div 
                                    key={book.BOOK_ID} 
                                    className="search-result-item"
                                    onClick={() => handleDropdownClick(book)}
                                >
                                    <span className="search-item-title">{book.TITLE}</span>
                                    <span className="search-item-author">by {book.AUTHOR_NAME}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {/* Show "No results" in dropdown only if loading is false */}
                    {searchTerm && !isLoading && liveSearchResults.length === 0 && (
                        <div className="search-results-dropdown" style={{ padding: '12px 20px', textAlign: 'center', color: '#777' }}>
                            No books found.
                        </div>
                    )}
                </div>
                
                <h3 style={{marginTop: '30px'}}>
                    {searchTerm && books.length > 0 ? `Search Results for "${searchTerm}"` : 'All Available Books'}
                </h3>

                <table className="styled-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Publisher</th>
                            <th>ISBN</th>
                            <th>Status</th>
                            {user.role === 'user' && <th>Action</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {books.length > 0 ? books.map(book => {
                            const isAvailable = book.is_borrowed_count === 0;
                            return (
                                <tr key={book.BOOK_ID}>
                                    <td>{book.TITLE}</td>
                                    <td>{book.AUTHOR_NAME}</td>
                                    <td>{book.PUBLISHER_NAME}</td>
                                    <td>{book.ISBN}</td>
                                    <td>{isAvailable ? 'Available' : 'Borrowed'}</td>
                                    {user.role === 'user' && (
                                        <td>
                                            <button 
                                                onClick={() => handleBorrow(book.BOOK_ID)}
                                                disabled={!isAvailable}
                                                className="neumorphic-button"
                                                style={{ 
                                                    color: isAvailable ? 'green' : 'gray',
                                                    cursor: isAvailable ? 'pointer' : 'not-allowed'
                                                }}
                                            >
                                                {isAvailable ? 'Borrow' : 'Unavailable'}
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={user.role === 'user' ? 6 : 5} style={{ textAlign: 'center' }}>
                                    {searchTerm ? 'No books found matching your search.' : 'No books are currently in the library.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </motion.div>
        </div>
    );
};

export default Home;

