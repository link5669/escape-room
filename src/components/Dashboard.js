import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import './Dashboard.css';

const Dashboard = ({ onNavigateToPractice, refreshTrigger }) => {
  const { student } = useStudent();
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      fetchProgressData();
    }
  }, [student, refreshTrigger]);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/students/${student.studentId}/progress`);
      const data = await response.json();

      if (response.ok) {
        setProgressData(data);
      } else {
        setError(data.error || 'Failed to load progress data');
      }
    } catch (error) {
      console.error('Error fetching progress data:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getOperationStats = (operation) => {
    if (!progressData || !progressData.progress) return null;
    
    const opData = progressData.progress[operation];
    if (!opData) return null;

    if (operation === 'multiplication' || operation === 'division') {
      // Calculate overall stats across difficulty tiers
      let totalProblems = 0;
      let totalTime = 0;
      let totalImprovement = 0;
      let tierCount = 0;

      ['easy', 'medium', 'hard'].forEach(tier => {
        if (opData[tier]) {
          totalProblems += opData[tier].totalProblems || 0;
          totalTime += opData[tier].totalTime || 0;
          if (opData[tier].improvementRate) {
            totalImprovement += opData[tier].improvementRate;
            tierCount++;
          }
        }
      });

      return {
        totalProblems,
        avgSpeed: totalProblems > 0 ? totalTime / totalProblems : 0,
        improvementRate: tierCount > 0 ? totalImprovement / tierCount : 0
      };
    } else {
      // Addition and subtraction
      return {
        totalProblems: opData.totalProblems || 0,
        avgSpeed: opData.avgSpeed || 0,
        improvementRate: opData.improvementRate || 0
      };
    }
  };

  const formatTime = (milliseconds) => {
    if (milliseconds < 1000) {
      return `${Math.round(milliseconds)}ms`;
    } else {
      return `${(milliseconds / 1000).toFixed(1)}s`;
    }
  };

  const getMotivationalMessage = () => {
    if (!progressData || !progressData.progress) {
      return "Start practicing to see your progress! 🚀";
    }

    const streak = progressData.progress.streakDays || 0;
    const totalSessions = progressData.progress.totalSessions || 0;

    if (streak >= 7) {
      return "🔥 Amazing streak! You're on fire!";
    } else if (streak >= 3) {
      return "💪 Great job! Keep the streak going!";
    } else if (totalSessions > 0) {
      return "📚 Keep practicing to build your streak!";
    } else {
      return "🎯 Ready to start your math journey?";
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-message">
          <h3>⚠️ Error</h3>
          <p>{error}</p>
          <button onClick={fetchProgressData} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Check if this is a new student (no progress data)
  const isNewStudent = !progressData || 
    !progressData.progress || 
    !progressData.progress.totalSessions || 
    progressData.progress.totalSessions === 0;

  // Show welcome screen for new students
  if (isNewStudent) {
    return (
      <div className="dashboard-container">
        <div className="welcome-screen">
          <div className="welcome-card">
            <h1>Welcome to Fast Facts, {student?.name}! 🎉</h1>
            <p className="welcome-subtitle">Get ready to master your math facts and compete with your classmates!</p>
            
            <div className="welcome-features">
              <div className="feature-item">
                <div className="feature-icon">🎯</div>
                <div className="feature-content">
                  <h3>Practice Sessions</h3>
                  <p>Solve math problems and improve your speed and accuracy</p>
                </div>
              </div>
              
              <div className="feature-item">
                <div className="feature-icon">🏆</div>
                <div className="feature-content">
                  <h3>Growth-Based Leaderboard</h3>
                  <p>Compete fairly based on your improvement, not just raw speed</p>
                </div>
              </div>
              
              <div className="feature-item">
                <div className="feature-icon">🔥</div>
                <div className="feature-content">
                  <h3>Streak Rewards</h3>
                  <p>Build daily practice streaks to earn bonus points</p>
                </div>
              </div>
            </div>

            <div className="welcome-actions">
              <button 
                onClick={() => onNavigateToPractice && onNavigateToPractice()} 
                className="start-practicing-button"
              >
                🚀 Start Your First Practice Session!
              </button>
            </div>

            <div className="welcome-tips">
              <h4>💡 Pro Tips:</h4>
              <ul>
                <li>Practice regularly to build your streak</li>
                <li>Focus on accuracy first, then speed</li>
                <li>Check the leaderboard to see how you're improving</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const operations = ['multiplication', 'division', 'addition', 'subtraction'];
  const operationNames = {
    multiplication: 'Multiplication',
    division: 'Division',
    addition: 'Addition',
    subtraction: 'Subtraction'
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {student?.name}! 👋</h1>
        <p className="motivational-message">{getMotivationalMessage()}</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <div className="stat-value">{progressData?.progress?.streakDays || 0}</div>
            <div className="stat-label">Best Streak</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{progressData?.progress?.totalSessions || 0}</div>
            <div className="stat-label">Sessions</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-content">
            <div className="stat-value">
              {progressData?.recentSessions?.length || 0}
            </div>
            <div className="stat-label">This Week</div>
          </div>
        </div>
      </div>

      <div className="progress-section">
        <h2>Your Progress by Operation</h2>
        <div className="operations-grid">
          {operations.map(operation => {
            const stats = getOperationStats(operation);
            if (!stats || stats.totalProblems === 0) {
              return (
                <div key={operation} className="operation-card empty">
                  <div className="operation-icon">
                    {operation === 'multiplication' ? '✖️' : 
                     operation === 'division' ? '➗' :
                     operation === 'addition' ? '➕' : '➖'}
                  </div>
                  <div className="operation-name">{operationNames[operation]}</div>
                  <div className="no-data">No practice yet</div>
                </div>
              );
            }

            return (
              <div key={operation} className="operation-card">
                <div className="operation-icon">
                  {operation === 'multiplication' ? '✖️' : 
                   operation === 'division' ? '➗' :
                   operation === 'addition' ? '➕' : '➖'}
                </div>
                <div className="operation-name">{operationNames[operation]}</div>
                
                <div className="operation-stats">
                  <div className="stat-row">
                    <span className="stat-label">Problems:</span>
                    <span className="stat-value">{stats.totalProblems}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Avg Time:</span>
                    <span className="stat-value">{formatTime(stats.avgSpeed)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Improvement:</span>
                    <span className={`stat-value ${stats.improvementRate > 0 ? 'positive' : 'neutral'}`}>
                      {stats.improvementRate > 0 ? '+' : ''}{stats.improvementRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {progressData?.recentSessions && progressData.recentSessions.length > 0 && (
        <div className="recent-sessions">
          <h2>Recent Practice Sessions</h2>
          <div className="sessions-list">
            {progressData.recentSessions.slice(0, 5).map((session, index) => (
              <div key={session.id || index} className="session-item">
                <div className="session-date">
                  {session.timestamp 
                    ? new Date(session.timestamp).toLocaleDateString()
                    : 'Invalid Date'}
                </div>
                <div className="session-stats">
                  <span className="accuracy">{session.accuracy.toFixed(1)}% accuracy</span>
                  <span className="problems">{session.totalProblems} problems</span>
                  <span className="time">{formatTime(session.avgResponseTime)} avg</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
