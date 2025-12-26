//Src Analytics
import { useEffect, useState } from 'react';
import api from '../api/api';
import AccuracyByDeck from '../components/chart/AccuracyByDeck';
import DailyReviewsChart from '../components/chart/DailyReviewsChart';
import XpProgress from '../components/chart/XpProgress';
import StatCard from '../common/StatCard';
import './AnalyticsPage.css';

export default function AnalyticsPage() {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    api.get('/progress').then(res => setProgress(res.data));
  }, []);

  if (!progress) return <p>Loading analytics...</p>;

  return (
    <div className="analytics-page">
      <h1>📊 Learning Analytics</h1>

      <div className="stats-grid">
        <StatCard title="Accuracy" value={`${progress.accuracy}%`} />
        <StatCard title="Streak 🔥" value={`${progress.streak} days`} />
        <StatCard title="Level" value={progress.level} />
        <StatCard title="Total XP" value={progress.total_xp} />
      </div>

      <div className="charts-grid">
        <XpProgress progress={progress} />
        <DailyReviewsChart />
        <AccuracyByDeck />
      </div>
    </div>
  );
}
