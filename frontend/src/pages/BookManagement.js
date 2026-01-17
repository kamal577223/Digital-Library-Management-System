import React, { useContext, useState, useEffect, useCallback } from 'react'; // 1. Import useCallback
import axios from 'axios';
import { AuthContext } from '../App';
import { motion } from 'framer-motion';

const BookManagement = () => {
    const { token } = useContext(AuthContext);
    const [books, setBooks] = useState([]);
    const [formData, setFormData] = useState({ BOOK_ID: '', TITLE: '', AUTHOR_ID: '', PUBLISHER_ID: '', DEPT_ID: '' });
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    // 2. Wrap fetchBooks in useCallback
    const fetchBooks = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get('http://localhost:5000/api/books', { headers: { 'x-auth-token': token } });
            setBooks(res.data);
        } catch (err) {
            setMessage('Error fetching books.');
        }
    }, [token]); // It depends on 'token'

    useEffect(() => {
        fetchBooks();
        // 3. Add fetchBooks to the dependency array
    }, [fetchBooks]);

    const handleFormChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const resetForm = () => {
        setFormData({ BOOK_ID: '', TITLE: '', AUTHOR_ID: '', PUBLISHER_ID: '', DEPT_ID: '' });
        setIsEditing(false);
        setEditId(null);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            if (isEditing) {
                // Update
                await axios.put(`http://localhost:5000/api/books/admin/${editId}`, formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Book updated successfully!');
            } else {
                // Add (Note: ISBN is generated on the server)
                await axios.post('http://localhost:5000/api/books/admin', formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Book added successfully! ISBN generated.');
            }
            resetForm();
            fetchBooks();
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not perform operation.'}`);
        }
    };
    
    const handleEdit = (book) => {
        setIsEditing(true);
        setEditId(book.BOOK_ID);
        // Load existing data for editing
        setFormData({ 
            BOOK_ID: book.BOOK_ID, 
            TITLE: book.TITLE, 
            AUTHOR_ID: book.AUTHOR_ID, 
            PUBLISHER_ID: book.PUBLISHER_ID, 
            DEPT_ID: book.DEPT_ID 
        });
    };
    
    const handleDelete = async (book_id) => {
        if (!window.confirm('Are you sure you want to delete this book?')) return;
        setMessage('');
        try {
            await axios.delete(`http://localhost:5000/api/books/admin/${book_id}`, { headers: { 'x-auth-token': token } });
            setMessage('✅ Book deleted successfully!');
            fetchBooks();
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not delete book.'}`);
        }
    };

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
            >
                <h2>Book CRUD Management (Admin Only)</h2>
                {message && <p style={{ color: message.startsWith('✅') ? 'green' : 'red' }}>{message}</p>}
                
                {/* ADD/UPDATE FORM */}
                <div className="neumorphic-card" style={{ marginBottom: '30px' }}>
                    <h3>{isEditing ? `Update Book: ${editId}` : 'Add New Book'}</h3>
                    <form onSubmit={handleFormSubmit}>
                        <label>Book ID</label>
                        <input type="text" name="BOOK_ID" placeholder="Book ID (e.g., K0002)" value={formData.BOOK_ID} onChange={handleFormChange} required={!isEditing} disabled={isEditing} className="neumorphic-input" /><br/>
                        <label>Title</label>
                        <input type="text" name="TITLE" placeholder="Title" value={formData.TITLE} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                        <label>Author ID</label>
                        <input type="text" name="AUTHOR_ID" placeholder="Author ID (e.g., A0001)" value={formData.AUTHOR_ID} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                        <label>Publisher ID</label>
                        <input type="text" name="PUBLISHER_ID" placeholder="Publisher ID (e.g., P0001)" value={formData.PUBLISHER_ID} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                        <label>Dept ID</label>
                        <input type="text" name="DEPT_ID" placeholder="Dept ID (e.g., D0001)" value={formData.DEPT_ID} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                        <button type="submit" className="neumorphic-button neumorphic-button-primary">
                            {isEditing ? 'Update Book' : 'Add Book'}
                        </button>
                        {isEditing && <button type="button" onClick={resetForm} className="neumorphic-button" style={{ marginLeft: '10px' }}>Cancel</button>}
                    </form>
                </div>

                {/* LIST BOOKS */}
                <h3>Current Books</h3>
                <table className="styled-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>ISBN</th>
                            <th>Author</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map(book => (
                            <tr key={book.BOOK_ID}>
                                G<td>{book.BOOK_ID}</td>
                                <td>{book.TITLE}</td>
                                <td>{book.ISBN}</td>
                                <td>{book.AUTHOR_NAME}</td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <button onClick={() => handleEdit(book)} className="neumorphic-button">Edit</button>
                                    <button onClick={() => handleDelete(book.BOOK_ID)} className="neumorphic-button neumorphic-button-danger">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </motion.div>
        </div>
    );
};

export default BookManagement;
