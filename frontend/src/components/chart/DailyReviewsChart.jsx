import { useEffect, useState } from 'react';
import api from '../../api/api';
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

export default function DailyReviewsChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get('/analytics/daily-reviews').then(res => setData(res.data));
  }, []);

  return (
    <div className="chart-card">
      <h3>Daily Reviews</h3>
      <LineChart width={350} height={250} data={data}>
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip />
        <Line dataKey="count" stroke="#2196F3" />
      </LineChart>
    </div>
  );
}
