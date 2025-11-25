import React, { useState, useEffect, useRef } from 'react';
import { useStudent } from '../context/StudentContext';
import { generateMixedProblemSet, generateAdaptiveProblemSet } from '../utils/problemGenerator';
import { calculateSessionStats, formatTime, getPerformanceMessage } from '../utils/growthCalculator';
import './PracticeSession.css';

const PracticeSession = ({ onSessionComplete }) => {
  const { student } = useStudent();
  const [sessionState, setSessionState] = useState('setup'); // 'setup', 'practicing', 'completed'
  const [problems, setProblems] = useState([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [results, setResults] = useState([]);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [problemStartTime, setProblemStartTime] = useState(null);
  const [streak, setStreak] = useState(0);
  const [currentSessionStreak, setCurrentSessionStreak] = useState(0);
  const [sessionStats, setSessionStats] = useState(null);
  const [loadingStreak, setLoadingStreak] = useState(true);
  const [allowedOperations, setAllowedOperations] = useState(['multiplication', 'division', 'addition', 'subtraction']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const inputRef = useRef(null);

  const problemCount = 30;
  const maxProblems = 30;

  useEffect(() => {
    if (sessionState === 'practicing' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [sessionState, currentProblemIndex]);

  // Fetch current streak and configuration when component mounts
  useEffect(() => {
    const fetchData = async () => {
      if (student) {
        try {
          // Fetch streak data
          const progressResponse = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/students/${student.studentId}/progress`);
          const progressData = await progressResponse.json();
          
          if (progressResponse.ok && progressData.progress) {
            setStreak(progressData.progress.streakDays || 0);
          }

          // Fetch configuration
          const configResponse = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/config`);
          const configData = await configResponse.json();
          
          if (configResponse.ok && configData.allowedOperations) {
            setAllowedOperations(configData.allowedOperations);
          }
        } catch (error) {
          console.error('Error fetching data:', error);
        } finally {
          setLoadingStreak(false);
        }
      }
    };

    fetchData();
  }, [student]);

  const generateNextProblems = () => {
    // Calculate performance metrics for adaptive difficulty
    const recentResults = results.slice(-5); // Last 5 problems
    const recentAccuracy = recentResults.length > 0 
      ? (recentResults.filter(r => r.correct).length / recentResults.length) * 100 
      : 100;
    
    const avgResponseTime = recentResults.length > 0
      ? recentResults.reduce((sum, r) => sum + r.responseTime, 0) / recentResults.length
      : 3000;

    const performanceMetrics = {
      currentStreak: currentSessionStreak,
      avgResponseTime,
      recentAccuracy,
      problemIndex: currentProblemIndex
    };

    // Generate more adaptive problems, but don't exceed maxProblems
    const remainingSlots = maxProblems - problems.length;
    const problemsToGenerate = Math.min(5, remainingSlots);
    
    if (problemsToGenerate > 0) {
      const newProblems = generateAdaptiveProblemSet(problemsToGenerate, performanceMetrics, allowedOperations);
      setProblems(prev => [...prev, ...newProblems]);
    }
  };

  const startSession = () => {
    // Start with initial problems, then generate adaptively
    const initialProblems = generateMixedProblemSet(5, allowedOperations); // Start with 5 problems
    setProblems(initialProblems);
    setSessionState('practicing');
    setSessionStartTime(Date.now());
    setProblemStartTime(Date.now());
    setCurrentProblemIndex(0);
    setUserAnswer('');
    setResults([]);
    setCurrentSessionStreak(0);
  };

  const handleAnswerSubmit = (e) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (isSubmitting || !userAnswer.trim()) return;

    setIsSubmitting(true);

    const currentProblem = problems[currentProblemIndex];
    const responseTime = Date.now() - problemStartTime;
    const userAnswerNum = parseFloat(userAnswer);
    const isCorrect = Math.abs(userAnswerNum - currentProblem.answer) < 0.01;

    const result = {
      problemIndex: currentProblemIndex,
      problem: currentProblem,
      userAnswer: userAnswerNum,
      correct: isCorrect,
      responseTime: responseTime
    };

    const newResults = [...results, result];
    setResults(newResults);

    // Update current session streak
    if (isCorrect) {
      setCurrentSessionStreak(prev => prev + 1);
    } else {
      setCurrentSessionStreak(0);
    }

    // Move to next problem or complete session
    if (currentProblemIndex < problems.length - 1 && currentProblemIndex < maxProblems - 1) {
      setTimeout(() => {
        setCurrentProblemIndex(prev => prev + 1);
        setUserAnswer('');
        setProblemStartTime(Date.now());
        setIsSubmitting(false); // Reset submission lock
        
        // Generate more problems if we're running low (3 or fewer left) and haven't reached max
        if (currentProblemIndex >= problems.length - 3 && problems.length < maxProblems) {
          generateNextProblems();
        }
      }, 800); // Reduced delay from 1.5s to 0.8s
    } else {
      // Session completed (either no more problems or reached max)
      // Don't auto-advance - let student review results
      completeSession(newResults);
    }
  };

  const completeSession = async (finalResults) => {
    const sessionDuration = Date.now() - sessionStartTime;
    const stats = calculateSessionStats(problems, finalResults);
    
    // Add current session streak to stats
    stats.currentStreak = currentSessionStreak;
    
    setSessionStats(stats);
    setSessionState('completed');

    // Save session to backend
    try {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: student.studentId,
          problems: problems,
          results: finalResults,
          sessionDuration: sessionDuration
        }),
      });
    } catch (error) {
      console.error('Error saving session:', error);
    }

    // Don't auto-call onSessionComplete - let student review results first
  };

  const resetSession = () => {
    setSessionState('setup');
    setProblems([]);
    setCurrentProblemIndex(0);
    setUserAnswer('');
    setResults([]);
    setSessionStartTime(null);
    setProblemStartTime(null);
    setCurrentSessionStreak(0);
    setSessionStats(null);
    setIsSubmitting(false);
  };

  if (sessionState === 'setup') {
    return (
      <div className="practice-setup">
        <div className="setup-card">
          <h2>Ready to Practice?</h2>
          <p>You'll solve {problemCount} math problems</p>
          <p>It'll be a mix of what we're working on this week</p>
          <div className="streak-info">
            <p>🔥 Best Streak: {loadingStreak ? 'Loading...' : `${streak} correct answers`}</p>
          </div>
          <button onClick={startSession} className="start-button">
            Start Practice Session
          </button>
        </div>
      </div>
    );
  }

  if (sessionState === 'completed') {
    return (
      <div className="session-completed">
        <div className="completion-card">
          <h2>🎉 Session Complete!</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{sessionStats.accuracy}%</div>
              <div className="stat-label">Accuracy</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{formatTime(sessionStats.avgResponseTime)}</div>
              <div className="stat-label">Avg Time</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{sessionStats.correctAnswers}</div>
              <div className="stat-label">Correct</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{sessionStats.currentStreak || 0}</div>
              <div className="stat-label">Final Streak</div>
            </div>
          </div>
          
          <div className="performance-message">
            {getPerformanceMessage(sessionStats.accuracy, sessionStats.avgResponseTime, 0)}
          </div>

          <div className="action-buttons">
            <button onClick={resetSession} className="practice-again-button">
              Practice Again
            </button>
            <button onClick={() => onSessionComplete && onSessionComplete(sessionStats)} className="view-leaderboard-button">
              View Leaderboard
            </button>
            <button onClick={() => onSessionComplete && onSessionComplete(sessionStats)} className="continue-button">
              Continue to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentProblem = problems[currentProblemIndex];
    const progress = ((currentProblemIndex + 1) / Math.min(problems.length, maxProblems)) * 100;
  const lastResult = results[results.length - 1];

  return (
    <div className="practice-session">
      <div className="session-header">
        <div className="progress-info">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="progress-text">
            {currentProblemIndex + 1} of {Math.min(problems.length, maxProblems)}
          </span>
        </div>
        <div className="streak-display">
          🔥 {currentSessionStreak}
        </div>
      </div>

      <div className="problem-container">
        {lastResult && (
          <div className={`feedback ${lastResult.correct ? 'correct' : 'incorrect'}`}>
            {lastResult.correct ? '✅ Correct!' : '❌ Incorrect!'}
            <div className="feedback-details">
              Answer: {lastResult.problem.answer} | 
              Time: {formatTime(lastResult.responseTime)}
            </div>
          </div>
        )}

        <div className="problem-card">
          <div className="problem-question">
            {currentProblem.question}
          </div>
          
          <form onSubmit={handleAnswerSubmit} className="answer-form">
            <input
              ref={inputRef}
              type="number"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Your answer"
              className="answer-input"
              autoFocus
            />
            <button type="submit" className="submit-button" disabled={isSubmitting}>
              Submit
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PracticeSession;
