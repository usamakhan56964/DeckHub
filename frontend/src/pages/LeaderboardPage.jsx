//src/pages/LeaderbardPage/jsx
import { useEffect, useState } from 'react';
import api from '../api/api';
import './LeaderboardPage.css';

export default function LeaderboardPage() {
  const [users, setUsers] = useState([]);
  const currentUser = localStorage.getItem('username');

  useEffect(() => {
    api.get('/progress/leaderboard?limit=20')
      .then(res => setUsers(res.data));
  }, []);

  return (
    <div className="leaderboard-page">
      <h1>🏆 Leaderboard</h1>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>User</th>
            <th>XP</th>
            <th>🔥 Streak</th>
            <th>Level</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u, i) => (
            <tr
              key={i}
              className={u.name === currentUser ? 'highlight' : ''}
            >
              <td>{i + 1}</td>
              <td>{u.name}</td>
              <td>{u.total_xp}</td>
              <td>{u.streak}</td>
              <td>{u.level}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
