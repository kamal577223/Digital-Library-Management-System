import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
// --- 1. Import motion HERE ---
import { motion } from 'framer-motion';

const LoginForm = ({ login }) => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setMessage(''); 
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', formData);
            // Call the login function from context
            login(res.data.token, res.data.role, res.data.username);

            // Redirect based on role
            if (res.data.role === 'admin') {
                navigate('/admin-dashboard');
            } else {
                navigate('/home');
            }
        } catch (err) {
            console.error(err.response ? err.response.data : err);
            const errorMsg = err.response?.data?.msg || 'Login failed: Network Error.';
            setMessage(`❌ Error: ${errorMsg}`);
        }
    };

    return (
        // --- 2. Add the container for correct margins ---
        <div className="container">
          {/* --- 3. Wrap your card in motion.div --- */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="neumorphic-card"
                style={{ maxWidth: '400px', margin: '50px auto' }} // Keep this style to center the card
            >
                <h2>Login</h2>
                <p style={{ color: 'gray' }}>Use your credentials to log in.</p>
                {message && <p style={{ color: 'red' }}>{message}</p>}
                
                <form onSubmit={onSubmit}>
                    <label>Username</label>
                    <input 
                        type="text" 
                        name="username" 
                        value={formData.username} 
                        onChange={onChange} 
                        required 
                        className="neumorphic-input"
                    />
                    <label>Password</label>
                    <input 
                        type="password" 
                        name="password" 
                        value={formData.password} 
                        onChange={onChange} 
                        required 
                        className="neumorphic-input"
                    />
                    <button type="submit" className="neumorphic-button neumorphic-button-primary">
                        Login
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '15px' }}>
                    Don't have an account? <Link to="/signup">Sign Up Here</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default LoginForm;
