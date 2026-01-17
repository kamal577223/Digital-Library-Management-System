import React, { useContext, useState, useEffect, useCallback } from 'react'; // 1. Import useCallback
import axios from 'axios';
import { AuthContext } from '../App';
import { motion } from 'framer-motion';

const AuthorManagement = () => {
    const { user, token } = useContext(AuthContext);
    const [authors, setAuthors] = useState([]);
    const [formData, setFormData] = useState({ AUTHOR_ID: '', AUTHOR_NAME: '', AUTHOR_ADDRESS: '' });
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    // 2. Wrap fetchAuthors in useCallback
    const fetchAuthors = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get('http://localhost:5000/api/authors', { headers: { 'x-auth-token': token } });
            setAuthors(res.data);
        } catch (err) {
            setMessage('Error fetching authors.');
        }
    }, [token]); // It depends on 'token'

    useEffect(() => {
        fetchAuthors();
        // 3. Add fetchAuthors to the dependency array
    }, [fetchAuthors]);

    const handleFormChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const resetForm = () => {
        setFormData({ AUTHOR_ID: '', AUTHOR_NAME: '', AUTHOR_ADDRESS: '' });
        setIsEditing(false);
        setEditId(null);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            if (isEditing) {
                await axios.put(`http://localhost:5000/api/authors/${editId}`, formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Author updated successfully!');
            } else {
                await axios.post('http://localhost:5000/api/authors', formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Author added successfully!');
            }
            resetForm();
            fetchAuthors();
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not perform operation.'}`);
        }
    };
    
    const handleEdit = (author) => {
        setIsEditing(true);
        setEditId(author.AUTHOR_ID);
        setFormData({
            AUTHOR_ID: author.AUTHOR_ID,
            AUTHOR_NAME: author.AUTHOR_NAME,
            AUTHOR_ADDRESS: author.AUTHOR_ADDRESS
        });
    };
    
    const handleDelete = async (author_id) => {
        if (!window.confirm('Are you sure you want to delete this author?')) return;
        setMessage('');
        try {
            await axios.delete(`http://localhost:5000/api/authors/${author_id}`, { headers: { 'x-auth-token': token } });
            setMessage('✅ Author deleted successfully!');
            fetchAuthors();
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not delete author.'}`);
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
                <h2>Author Details</h2>
                {message && <p style={{ color: message.startsWith('✅') ? 'green' : 'red' }}>{message}</p>}
                
                {user.role === 'admin' && (
                    <div className="neumorphic-card" style={{ marginBottom: '30px' }}>
                        <h3>{isEditing ? 'Update Author' : 'Add New Author'}</h3>
                        <form onSubmit={handleFormSubmit}>
                            <label>Author ID</label>
                            <input type="text" name="AUTHOR_ID" placeholder="e.g., A0002" value={formData.AUTHOR_ID} onChange={handleFormChange} required disabled={isEditing} className="neumorphic-input" /><br/>
                            <label>Author Name</label>
                            <input type="text" name="AUTHOR_NAME" placeholder="Author Name" value={formData.AUTHOR_NAME} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                            <label>Address</label>
                            <input type="text" name="AUTHOR_ADDRESS" placeholder="Address" value={formData.AUTHOR_ADDRESS} onChange={handleFormChange} className="neumorphic-input" /><br/>
                            <button type="submit" className="neumorphic-button neumorphic-button-primary">
                                {isEditing ? 'Update Author' : 'Add Author'}
                            </button>
                            {isEditing && <button type="button" onClick={resetForm} className="neumorphic-button" style={{ marginLeft: '10px' }}>Cancel</button>}
                        </form>
                    </div>
                )}

                <h3>Current Authors</h3>
                <table className="styled-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Address</th>
                            {user.role === 'admin' && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {authors.map(author => (
                            <tr key={author.AUTHOR_ID}>
                                <td>{author.AUTHOR_ID}</td>
                                <td>{author.AUTHOR_NAME}</td>
                                <td>{author.AUTHOR_ADDRESS}</td>
                                {user.role === 'admin' && (
                                    <td style={{ display: 'flex', gap: '5px' }}>
                                        <button onClick={() => handleEdit(author)} className="neumorphic-button">Edit</button>
                                        <button onClick={() => handleDelete(author.AUTHOR_ID)} className="neumorphic-button neumorphic-button-danger">Delete</button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </motion.div>
        </div>
    );
};

export default AuthorManagement;
