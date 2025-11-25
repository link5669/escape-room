// components/EscapeRoom.jsx
import React, { useState, useEffect } from 'react';
import locksData from '../data/locksData'; // import the 7 stations data

// Helper to shuffle an array
const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const EscapeRoom = () => {
  const [stations, setStations] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [completed, setCompleted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  useEffect(() => {
    // Randomize station order
    const randomizedStations = shuffleArray(locksData).map(station => {
      // Pick a random question variant for each station
      const variant = station.variants[Math.floor(Math.random() * station.variants.length)];
      return { ...station, variant };
    });
    setStations(randomizedStations);
    setCurrentQuestion(randomizedStations[0].variant);
  }, []);

  if (!stations.length) return <div>Loading stations...</div>;

  const handleSubmit = () => {
    if (userAnswer.trim() === '') return alert('Please enter an answer!');
    const correct = userAnswer.trim() === currentQuestion.answer;
    alert(correct ? '✅ Correct!' : `❌ Incorrect. Try again`);
    setUserAnswer('');
    if (correct)
    if (currentIndex + 1 < stations.length) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setCurrentQuestion(stations[nextIndex].variant);
    } else {
      setCompleted(true);
    }
  };

  if (completed) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>🎉 Congratulations! You completed the Escape Room.</h2>
      </div>
    );
  }

  const currentStation = stations[currentIndex];

  return (
    <div style={{ padding: '2rem' }}>
      <h2>{currentStation.color} {currentStation.title}</h2>
      <p><strong>Question:</strong> {currentQuestion.prompt}</p>
      <input
        type="text"
        value={userAnswer}
        onChange={(e) => setUserAnswer(e.target.value)}
        placeholder="Enter your answer here"
        style={{ padding: '0.5rem', fontSize: '1rem', width: '60%' }}
      />
      <button onClick={handleSubmit} style={{ marginLeft: '1rem', padding: '0.5rem 1rem', fontSize: '1rem' }}>
        Submit
      </button>
      <p>Station {currentIndex + 1} of {stations.length}</p>
    </div>
  );
};

export default EscapeRoom;
