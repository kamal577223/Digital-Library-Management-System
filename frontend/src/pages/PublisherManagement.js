import React, { useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import { motion } from 'framer-motion';

const PublisherManagement = () => {
    const { user, token } = useContext(AuthContext);
    const [publishers, setPublishers] = useState([]);
    const [formData, setFormData] = useState({ PUBLISHER_ID: '', PUBLISHER_NAME: '', PUBLISHER_ADDRESS: '' });
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const fetchPublishers = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get('http://localhost:5000/api/publishers', { headers: { 'x-auth-token': token } });
            setPublishers(res.data);
        } catch (err) {
            setMessage('Error fetching publishers.');
        }
    }, [token]); 

    useEffect(() => {
        fetchPublishers();
    }, [fetchPublishers]);

    const handleFormChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const resetForm = () => {
        setFormData({ PUBLISHER_ID: '', PUBLISHER_NAME: '', PUBLISHER_ADDRESS: '' });
        setIsEditing(false);
        setEditId(null);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            if (isEditing) {
                await axios.put(`http://localhost:5000/api/publishers/${editId}`, formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Publisher updated successfully!');
            } else {
                await axios.post('http://localhost:5000/api/publishers', formData, { headers: { 'x-auth-token': token } });
                setMessage('✅ Publisher added successfully!');
            }
            resetForm();
            fetchPublishers();
        } catch (err) {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not perform operation.'}`);
        }
    };
    
    const handleEdit = (publisher) => {
        setIsEditing(true);
        setEditId(publisher.PUBLISHER_ID);
        setFormData({ 
            PUBLISHER_ID: publisher.PUBLISHER_ID, 
            PUBLISHER_NAME: publisher.PUBLISHER_NAME, 
            PUBLISHER_ADDRESS: publisher.PUBLISHER_ADDRESS 
        });
    };
    
    const handleDelete = async (publisher_id) => {
        if (!window.confirm('Are you sure you want to delete this publisher?')) return;
        setMessage('');
        try {
            await axios.delete(`http://localhost:5000/api/publishers/${publisher_id}`, { headers: { 'x-auth-token': token } });
            setMessage('✅ Publisher deleted successfully!');
            fetchPublishers();
        } catch (err)
 {
            setMessage(`❌ Error: ${err.response?.data?.msg || 'Could not delete publisher.'}`);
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
                <h2>Publisher Details</h2>
                {message && <p style={{ color: message.startsWith('✅') ? 'green' : 'red' }}>{message}</p>}
                
                {user.role === 'admin' && (
                    <div className="neumorphic-card" style={{ marginBottom: '30px' }}>
                        <h3>{isEditing ? 'Update Publisher' : 'Add New Publisher'}</h3>
                        <form onSubmit={handleFormSubmit}>
                            <label>Publisher ID</label>
                            <input type="text" name="PUBLISHER_ID" placeholder="e.g., P0002" value={formData.PUBLISHER_ID} onChange={handleFormChange} required disabled={isEditing} className="neumorphic-input" /><br/>
                            <label>Publisher Name</label>
                            <input type="text" name="PUBLISHER_NAME" placeholder="Publisher Name" value={formData.PUBLISHER_NAME} onChange={handleFormChange} required className="neumorphic-input" /><br/>
                            <label>Address</label>
                            <input type="text" name="PUBLISHER_ADDRESS" placeholder="Address" value={formData.PUBLISHER_ADDRESS} onChange={handleFormChange} className="neumorphic-input" /><br/>
                            <button type="submit" className="neumorphic-button neumorphic-button-primary">
                                {isEditing ? 'Update Publisher' : 'Add Publisher'}
                            </button>
                            {isEditing && <button type="button" onClick={resetForm} className="neumorphic-button" style={{ marginLeft: '10px' }}>Cancel</button>}
                        </form>
                    </div>
                )}

                <h3>Current Publishers</h3>
                {/* --- ALL INLINE STYLES ARE REMOVED FROM THIS TABLE --- */}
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
                        {publishers.map(pub => (
                            <tr key={pub.PUBLISHER_ID}>
                                <td>{pub.PUBLISHER_ID}</td>
                                <td>{pub.PUBLISHER_NAME}</td>
                                <td>{pub.PUBLISHER_ADDRESS}</td>
                                {user.role === 'admin' && (
                                    <td style={{ display: 'flex', gap: '5px' }}>
                                        <button onClick={() => handleEdit(pub)} className="neumorphic-button">Edit</button>
                                        <button onClick={() => handleDelete(pub.PUBLISHER_ID)} className="neumorphic-button neumorphic-button-danger" style={{marginLeft: '5px'}}>Delete</button>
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

export default PublisherManagement;

