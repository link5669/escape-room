import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    name: '',
    homeroom: ''
  });
  const [error, setError] = useState('');
  const [homerooms, setHomerooms] = useState([]);
  const [loadingHomerooms, setLoadingHomerooms] = useState(true);
  const { login, loading } = useStudent();

  // Fetch available homerooms on component mount
  useEffect(() => {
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
      } finally {
        setLoadingHomerooms(false);
      }
    };

    fetchHomerooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user starts typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.homeroom) {
      setError('Please enter your name and select your homeroom');
      return;
    }

    const result = await login(formData.name.trim(), formData.homeroom);
    
    if (!result.success) {
      setError(result.error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🧮 Fast Facts</h1>
          <p>Enter your name and homeroom to start practicing!</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="name">Your Name:</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              disabled={loading}
              className={error && !formData.name.trim() ? 'error' : ''}
            />
          </div>

          <div className="form-group">
            <label htmlFor="homeroom">Homeroom:</label>
            <select
              id="homeroom"
              name="homeroom"
              value={formData.homeroom}
              onChange={handleChange}
              disabled={loading || loadingHomerooms}
              className={error && !formData.homeroom ? 'error' : ''}
            >
              <option value="">
                {loadingHomerooms ? 'Loading homerooms...' : 'Select your homeroom'}
              </option>
              {homerooms.map(room => (
                <option key={room} value={room}>
                  {room}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Start Practicing!'}
          </button>
        </form>

        <div className="login-footer">
          <p>Practice your math facts and compete with your classmates!</p>
          <p>🏆 Earn points for improvement and streaks!</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
