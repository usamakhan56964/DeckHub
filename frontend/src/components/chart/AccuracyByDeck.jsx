import { useEffect, useState } from 'react';
import api from '../../api/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function AccuracyByDeck() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get('/analytics/accuracy-by-deck')
      .then(res => setData(res.data));
  }, []);

  return (
    <div className="chart-card">
      <h3>Accuracy by Deck</h3>
      <BarChart width={350} height={250} data={data}>
        <XAxis dataKey="title" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="accuracy" fill="#673AB7" />
      </BarChart>
    </div>
  );
}
