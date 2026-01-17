import React, { useContext, useState, useEffect, useCallback } from 'react'; // 1. Import useCallback
import axios from 'axios';
import { AuthContext } from '../App';
import { motion } from 'framer-motion';

const MyBorrowedBooks = () => {
    const { user, token } = useContext(AuthContext);
    const [borrowedBooks, setBorrowedBooks] = useState([]);
    const [message, setMessage] = useState('');

    // 2. Wrap fetchBorrowedBooks in useCallback
    const fetchBorrowedBooks = useCallback(async () => {
        if (!token) return; // Don't fetch if token isn't ready
        try {
            const res = await axios.get('http://localhost:5000/api/books/borrower', {
                headers: { 'x-auth-token': token }
            });
            setBorrowedBooks(res.data);
        } catch (err) {
            setMessage('Error fetching your books.');
        }
    }, [token]); // It depends on 'token'

    useEffect(() => {
        fetchBorrowedBooks();
        // 3. Add fetchBorrowedBooks to the dependency array
    }, [fetchBorrowedBooks]);

    const handleReturn = async (trans_id) => {
        try {
            const res = await axios.post(`http://localhost:5000/api/books/return/${trans_id}`, {}, {
                headers: { 'x-auth-token': token }
            });
            setMessage(`✅ ${res.data.msg}`);
            fetchBorrowedBooks(); // Refresh the list
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not return book.'}`);
        }
    };

    // Helper function to format ugly dates
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString(); // e.g., 10/29/2025
    };

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
            >
                <div className="neumorphic-card" style={{ marginBottom: '30px' }}>
                    <h2>My Borrowed Books ({user.username})</h2>
                    {message && <div style={{ color: message.startsWith('✅') ? 'green' : 'red', margin: '10px 0' }}>{message}</div>}
                </div>
                
                <table className="styled-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Borrow Date</th>
                            <th>Due Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {borrowedBooks.length > 0 ? borrowedBooks.map(book => (
                            <tr key={book.TRANS_ID}>
                                <td>{book.TITLE}</td>
                                <td>{formatDate(book.BORROW_DATE)}</td>
                                <td>{formatDate(book.DUE_DATE)}</td>
                                <td>
                                    <button 
                                        onClick={() => handleReturn(book.TRANS_ID)}
                                        className="neumorphic-button"
                                        style={{ color: '#E67E22' }} // Keep the orange color
                                    >
                                        Return Book
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="4">You have no books currently borrowed.</td></tr>
                        )}
                    </tbody>
                </table>
            </motion.div>
        </div>
    );
};

export default MyBorrowedBooks;
