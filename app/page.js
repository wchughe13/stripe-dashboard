'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [quarterlyARR, setQuarterlyARR] = useState([]);
  const [arrByState, setArrByState] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch quarterly ARR
        const arrRes = await fetch('/api/quarterly-arr');
        const arrData = await arrRes.json();
        setQuarterlyARR(arrData.data || []);

        // Fetch ARR by state
        const stateRes = await fetch('/api/quarterly-arr-by-state');
        const stateData = await stateRes.json();
        
        // Transform state data for stacked bar chart
        const stateByQuarter = {};
        (stateData.data || []).forEach(row => {
          if (!stateByQuarter[row.quarter_label]) {
            stateByQuarter[row.quarter_label] = { quarter: row.quarter_label };
          }
          stateByQuarter[row.quarter_label][row.state] = row.arr;
        });
        setArrByState(Object.values(stateByQuarter));

        // Fetch top customers
        const custRes = await fetch('/api/top-customers');
        const custData = await custRes.json();
        setTopCustomers(custData.data || []);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Get all unique states for the stacked chart
  const allStates = [...new Set(
    arrByState.flatMap(q => Object.keys(q).filter(k => k !== 'quarter'))
  )].sort();

  // Color palette for states
  const stateColors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
    '#06b6d4', '#f43f5e', '#22c55e', '#eab308', '#a855f7',
    '#db2777', '#0ea5e9', '#dc2626', '#059669', '#d97706',
    '#7c3aed', '#be185d', '#0284c7', '#b91c1c', '#047857',
    '#ca8a04', '#6d28d9'
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Subscription Analytics Dashboard
        </h1>
        <p className="text-gray-600 mb-8">Software subscription performance metrics</p>

        {/* Dashboard 1: Quarterly ARR Trend */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Quarterly ARR Trend
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Annual Recurring Revenue (ending MRR × 12) by quarter
          </p>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={quarterlyARR}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quarter_label" />
              <YAxis 
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              />
              <Bar dataKey="arr" fill="#3b82f6" name="ARR" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dashboard 2: Quarterly ARR by State */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Quarterly ARR by State
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Annual Recurring Revenue breakdown by state (stacked)
          </p>
          <ResponsiveContainer width="100%" height={500}>
            <BarChart data={arrByState}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quarter" />
              <YAxis 
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              />
              <Legend />
              {allStates.map((state, index) => (
                <Bar 
                  key={state} 
                  dataKey={state} 
                  stackId="a" 
                  fill={stateColors[index % stateColors.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dashboard 3: Top 10 Customers */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Top 10 Customers (Last 12 Months)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Period: December 31, 2023 - December 30, 2024
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer ID
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Revenue
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transactions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topCustomers.map((customer, index) => (
                  <tr key={customer.customer_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {customer.customer_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      ${customer.total_revenue.toLocaleString('en-US', { 
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2 
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {customer.transaction_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}