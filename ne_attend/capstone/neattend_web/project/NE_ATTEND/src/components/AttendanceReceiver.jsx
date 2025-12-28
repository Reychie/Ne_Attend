import React, { useState, useEffect } from 'react';

const AttendanceReceiver = () => {
    const [attendanceData, setAttendanceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        // Listen for messages from the extension
        const handleMessage = (event) => {
            if (event.data && event.data.type === 'ATTENDANCE_DATA') {
                setAttendanceData(event.data.payload);
                setMessage('Attendance data received from extension!');
            }
        };

        window.addEventListener('message', handleMessage);
        
        // Check if we're on the dashboard and should show attendance data
        if (window.location.pathname === '/dashboard') {
            // Try to get attendance data from localStorage (set by extension)
            const storedData = localStorage.getItem('neattend_attendance_data');
            if (storedData) {
                setAttendanceData(JSON.parse(storedData));
                localStorage.removeItem('neattend_attendance_data');
            }
        }

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    const handleSaveAttendance = async () => {
        if (!attendanceData) return;

        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/attendance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(attendanceData)
            });

            const result = await response.json();
            
            if (result.success) {
                setMessage('Attendance data saved successfully!');
                setAttendanceData(null);
            } else {
                setMessage('Error saving attendance data: ' + result.error);
            }
        } catch (error) {
            setMessage('Error saving attendance data: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (!attendanceData) {
        return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
                <h3>Waiting for attendance data from extension...</h3>
                <p>Please use the Trackit extension in a Google Meet session to send attendance data.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h2>Attendance Data Received</h2>
            {message && (
                <div style={{ 
                    padding: '10px', 
                    marginBottom: '20px', 
                    backgroundColor: message.includes('Error') ? '#ffebee' : '#e8f5e8',
                    color: message.includes('Error') ? '#c62828' : '#2e7d32',
                    borderRadius: '4px'
                }}>
                    {message}
                </div>
            )}
            
            <div style={{ marginBottom: '20px' }}>
                <h3>Meeting Details</h3>
                <p><strong>Meet Code:</strong> {attendanceData.meetCode}</p>
                <p><strong>Date:</strong> {attendanceData.date}</p>
                <p><strong>Start Time:</strong> {attendanceData.startTime}</p>
                <p><strong>End Time:</strong> {attendanceData.stopTime}</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h3>Participants ({attendanceData.participants.length})</h3>
                <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f5f5f5' }}>
                                <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Name</th>
                                <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Join Time</th>
                                <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Duration (min)</th>
                                <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Leave Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendanceData.participants.map((participant, index) => (
                                <tr key={index}>
                                    <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{participant.name}</td>
                                    <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{participant.joinTime}</td>
                                    <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{participant.attendedDuration}</td>
                                    <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{participant.leaveTime || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div style={{ textAlign: 'center' }}>
                <button 
                    onClick={handleSaveAttendance}
                    disabled={loading}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '16px'
                    }}
                >
                    {loading ? 'Saving...' : 'Save Attendance Data'}
                </button>
            </div>
        </div>
    );
};

export default AttendanceReceiver;
