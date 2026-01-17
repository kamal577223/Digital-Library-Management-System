import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App'; // Assuming App.js exports this

// Basic styling for the dashboard cards
const cardStyle = {
    padding: '20px',
    margin: '10px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: '#333',
    display: 'block',
    width: '300px',
    transition: 'transform 0.2s',
};

// A simple hover effect (can be done with CSS classes too)
const handleMouseOver = (e) => e.currentTarget.style.transform = 'scale(1.03)';
const handleMouseOut = (e) => e.currentTarget.style.transform = 'scale(1)';


const AdminDashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <div>
            <h2>Admin Dashboard</h2>
            <h3>Welcome, {user ? user.username : 'Admin'}!</h3>
            <p>Select an action to manage the library system.</p>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                
                <Link 
                    to="/admin/books" 
                    style={cardStyle} 
                    onMouseOver={handleMouseOver} 
                    onMouseOut={handleMouseOut}
                >
                    <h4>📚 Manage Books (CRUD)</h4>
                    <p>Add, edit, or delete book entries. View all books.</p>
                </Link>
                
                <Link 
                    to="/admin/authors" 
                    style={cardStyle} 
                    onMouseOver={handleMouseOver} 
                    onMouseOut={handleMouseOut}
                >
                    <h4>✍️ Manage Authors</h4>
                    <p>Add, edit, or delete author details.</p>
                </Link>
                
                {/* VVV ADD THIS LINK CARD VVV */}
                <Link 
                    to="/admin/publishers" 
                    style={cardStyle} 
                    onMouseOver={handleMouseOver} 
                    onMouseOut={handleMouseOut}
                >
                    <h4>🏢 Manage Publishers</h4>
                    <p>Add, edit, or delete publisher details.</p>
                </Link>
                
                <Link 
                    to="/admin/borrowed-log" 
                    style={cardStyle} 
                    onMouseOver={handleMouseOver} 
                    onMouseOut={handleMouseOut}
                >
                    <h4>🔄 View All Borrowed Books</h4>
                    <p>See all books currently checked out by all users.</p>
                </Link>

            </div>
        </div>
    );
};

export default AdminDashboard;