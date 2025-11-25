import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import './Leaderboard.css';

const Leaderboard = () => {
  const { student } = useStudent();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' or specific homeroom
  const [homerooms, setHomerooms] = useState([]);

  useEffect(() => {
    fetchLeaderboard();
  }, [filter]);

  useEffect(() => {
    fetchHomerooms();
  }, []);

  const fetchHomerooms = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/homerooms`);
      const data = await response.json();
      
      if (response.ok) {
        setHomerooms(data.homerooms);
      } else {
        // Fallback to default homerooms if API fails
        setHomerooms(['Raimo', 'Acquaviva', 'Marsden', 'Marazzi', 'Bond', 'Kelly']);
      }
    } catch (error) {
      console.error('Error fetching homerooms:', error);
      // Fallback to default homerooms
      setHomerooms(['Raimo', 'Acquaviva', 'Marsden', 'Marazzi', 'Bond', 'Kelly']);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const url = filter === 'all' 
        ? '/api/leaderboard' 
        : `/api/leaderboard?homeroom=${filter}`;
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}${url}`);
      const data = await response.json();

      if (response.ok) {
        setLeaderboard(data.students);
      } else {
        setError(data.error || 'Failed to load leaderboard');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  const getGrowthColor = (score) => {
    if (score >= 50) return '#27ae60'; // Green
    if (score >= 25) return '#f39c12'; // Orange
    if (score >= 10) return '#e67e22'; // Dark orange
    return '#e74c3c'; // Red
  };

  const getStreakColor = (streak) => {
    if (streak >= 7) return '#e74c3c'; // Red for high streaks
    if (streak >= 3) return '#f39c12'; // Orange
    return '#95a5a6'; // Gray
  };

  if (loading) {
    return (
      <div className="leaderboard-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="leaderboard-container">
        <div className="error-message">
          <h3>⚠️ Error</h3>
          <p>{error}</p>
          <button onClick={fetchLeaderboard} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h2>🏆 Class Leaderboard</h2>
        <p>Ranked by growth and improvement!</p>
        
        <div className="filter-controls">
          <label htmlFor="homeroom-filter">Filter by homeroom:</label>
          <select
            id="homeroom-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Homerooms</option>
            {homerooms.map(room => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="leaderboard-list">
        {leaderboard.length === 0 ? (
          <div className="no-data">
            <p>No students have practiced yet!</p>
            <p>Be the first to start practicing! 🚀</p>
          </div>
        ) : (
          leaderboard.map((studentData, index) => {
            const isCurrentStudent = student && student.studentId === studentData.studentId;
            
            return (
              <div
                key={studentData.studentId}
                className={`leaderboard-item ${isCurrentStudent ? 'current-student' : ''}`}
              >
                <div className="rank">
                  {getRankIcon(index)}
                </div>
                
                <div className="student-info">
                  <div className="student-name">
                    {studentData.name}
                    {isCurrentStudent && <span className="you-badge">YOU</span>}
                  </div>
                  <div className="student-homeroom">
                    {studentData.homeroom}
                  </div>
                </div>

                <div className="stats">
                  <div className="stat-group">
                    <div className="stat-label">Growth Score</div>
                    <div 
                      className="stat-value growth-score"
                      style={{ color: getGrowthColor(studentData.growthScore) }}
                    >
                      {studentData.growthScore.toFixed(1)}
                    </div>
                  </div>
                  
                  <div className="stat-group">
                    <div className="stat-label">Best Streak</div>
                    <div 
                      className="stat-value streak"
                      style={{ color: getStreakColor(studentData.streakDays) }}
                    >
                      🔥 {studentData.streakDays}
                    </div>
                  </div>
                  
                  <div className="stat-group">
                    <div className="stat-label">Speed Up</div>
                    <div className="stat-value speed-improvement">
                      {studentData.speedImprovement > 0 ? '+' : ''}
                      {studentData.speedImprovement.toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="stat-group">
                    <div className="stat-label">Sessions</div>
                    <div className="stat-value sessions">
                      {studentData.totalSessions}
                    </div>
                  </div>
                  
                  <div className="stat-group">
                    <div className="stat-label">Practice Bonus</div>
                    <div className="stat-value practice-bonus">
                      +{studentData.practiceBonus || 0}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="leaderboard-footer">
        <div className="legend">
          <h4>How it works:</h4>
          <ul>
            <li><strong>Growth Score:</strong> Based on speed improvement, streaks, and practice frequency</li>
            <li><strong>Best Streak:</strong> Most consecutive correct answers in a single session</li>
            <li><strong>Speed Up:</strong> How much faster you're getting</li>
            <li><strong>Sessions:</strong> Total practice sessions completed</li>
            <li><strong>Practice Bonus:</strong> Extra points for practicing regularly!</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
