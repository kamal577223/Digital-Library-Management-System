import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const AdminBorrowedLog = () => {
    const { token } = useContext(AuthContext);
    const [allBorrowed, setAllBorrowed] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchAllBorrowed();
    }, []);

    const fetchAllBorrowed = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/books/admin/borrowed', {
                headers: { 'x-auth-token': token }
            });
            setAllBorrowed(res.data);
        } catch (err) {
            setMessage('Error fetching borrowed books log.');
        }
    };

    return (
        <div>
            <h2>All Currently Borrowed Books (Admin View)</h2>
            {message && <div style={{ color: 'red', margin: '10px 0' }}>{message}</div>}
            
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Book Title</th>
                        <th>Borrower Name</th>
                        <th>Borrower ID</th>
                        <th>Borrow Date</th>
                        <th>Due Date</th>
                    </tr>
                </thead>
                <tbody>
                    {allBorrowed.length > 0 ? allBorrowed.map(item => (
                        <tr key={item.TRANS_ID} style={{ borderBottom: '1px solid #ccc' }}>
                            <td>{item.BookTitle}</td>
                            <td>{item.BorrowerName}</td>
                            <td>{item.BRW_ID}</td>
                            <td>{item.BORROW_DATE}</td>
                            <td>{item.DUE_DATE}</td>
                        </tr>
                    )) : (
                        <tr><td colSpan="5">No books are currently borrowed by any user.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default AdminBorrowedLog;