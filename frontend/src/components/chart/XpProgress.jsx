import { PieChart, Pie, Cell } from 'recharts';

export default function XpProgress({ progress }) {
  const data = [
    { name: 'Current XP', value: progress.total_xp % 500 },
    { name: 'Remaining', value: progress.xp_to_next_level }
  ];

  return (
    <div className="chart-card">
      <h3>XP Progress</h3>
      <PieChart width={300} height={250}>
        <Pie data={data} dataKey="value" innerRadius={60} outerRadius={90}>
          <Cell fill="#4CAF50" />
          <Cell fill="#E0E0E0" />
        </Pie>
      </PieChart>
    </div>
  );
}
