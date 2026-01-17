import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

// (Using the same styling as your LoginForm)
const containerStyle = {
    maxWidth: '450px', margin: '50px auto', padding: '30px', 
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)', 
    borderRadius: '15px', background: 'linear-gradient(145deg, #e6e6e6, #ffffff)'
};
const inputStyle = {
    width: '100%', padding: '12px 20px', margin: '8px 0', display: 'inline-block',
    border: 'none', borderRadius: '10px', boxSizing: 'border-box',
    boxShadow: 'inset 5px 5px 10px #bebebe, inset -5px -5px 10px #ffffff'
};
const buttonStyle = {
    width: '100%', backgroundColor: '#007bff', color: 'white', padding: '14px 20px', 
    margin: '8px 0', border: 'none', borderRadius: '10px', cursor: 'pointer',
    boxShadow: '5px 5px 10px #bebebe, -5px -5px 10px #ffffff'
};


const SignupForm = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        name: '',
        address: '',
        phone: ''
    });
    const [message, setMessage] = useState('');
    const navigate = useNavigate(); // To redirect after success

    const { username, password, name, address, phone } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setMessage('');
        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', formData);
            setMessage(`✅ ${res.data.msg} Redirecting to login...`);
            // Redirect to login after 2 seconds
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            const errorMsg = err.response?.data?.msg || 'Registration failed.';
            setMessage(`❌ Error: ${errorMsg}`);
        }
    };

    return (
        <div style={containerStyle}>
            <h2>Create New User Account</h2>
            {message && <p style={{ color: message.startsWith('✅') ? 'green' : 'red' }}>{message}</p>}
            
            <form onSubmit={onSubmit}>
                <label>Full Name*</label>
                <input type="text" name="name" value={name} onChange={onChange} required style={inputStyle} />
                
                <label>Username*</label>
                <input type="text" name="username" value={username} onChange={onChange} required style={inputStyle} />
                
                <label>Password*</label>
                <input type="password" name="password" value={password} onChange={onChange} required style={inputStyle} />
                
                <label>Address</label>
                <input type="text" name="address" value={address} onChange={onChange} style={inputStyle} />
                
                <label>Phone</label>
                <input type="text" name="phone" value={phone} onChange={onChange} style={inputStyle} />
                
                <button type="submit" style={buttonStyle}>Sign Up</button>
            </form>
            
            <p style={{ textAlign: 'center', marginTop: '15px' }}>
                Already have an account? <Link to="/login">Log In</Link>
            </p>
        </div>
    );
};

export default SignupForm;