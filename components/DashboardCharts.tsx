import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { AnalysisResult, Severity } from '../types';

interface DashboardChartsProps {
  data: AnalysisResult;
}

const SEVERITY_COLORS = {
  [Severity.LOW]: '#3b82f6', // Blue
  [Severity.MEDIUM]: '#eab308', // Yellow
  [Severity.HIGH]: '#f97316', // Orange
  [Severity.CRITICAL]: '#ef4444', // Red
};

export const SeverityPieChart: React.FC<DashboardChartsProps> = ({ data }) => {
  const severityCounts = data.anomalies.reduce((acc, anomaly) => {
    acc[anomaly.severity] = (acc[anomaly.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(severityCounts).map(key => ({
    name: key,
    value: severityCounts[key],
  }));

  if (chartData.length === 0) {
    return <div className="flex items-center justify-center h-64 text-gray-400">ไม่มีข้อมูลความผิดปกติ</div>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.name as Severity] || '#8884d8'} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ActorBarChart: React.FC<DashboardChartsProps> = ({ data }) => {
  const chartData = data.actors.slice(0, 10).map(actor => ({
    name: actor.identity.length > 15 ? actor.identity.substring(0, 15) + '...' : actor.identity,
    count: actor.count,
    fullIdentity: actor.identity
  }));

  if (chartData.length === 0) {
    return <div className="flex items-center justify-center h-64 text-gray-400">ไม่มีข้อมูลผู้ใช้งาน</div>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={120} style={{ fontSize: '0.8rem' }} />
          <Tooltip 
            formatter={(value: number) => [value, 'กิจกรรม']}
            labelFormatter={(label, payload) => payload[0]?.payload?.fullIdentity || label}
          />
          <Legend />
          <Bar dataKey="count" name="จำนวนกิจกรรม" fill="#6366f1" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};