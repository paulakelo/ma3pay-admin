import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { 
  Users, 
  Map, 
  Bus, 
  Banknote, 
  Star,
  TrendingUp
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { API_URL, DEMO_MODE } from '../lib/api';
import { DEMO_DASHBOARD_DATA } from '../lib/demoData';

export default function DashboardHome() {
  const { token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (DEMO_MODE) {
      setData(DEMO_DASHBOARD_DATA);
      setLoading(false);
      return;
    }

    const fetchDashboard = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error('Failed to fetch dashboard data');
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token]);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!data) return null;

  const stats = [
    { name: 'Total Revenue', value: `Ksh ${data.summary.totalRevenue.toLocaleString()}`, icon: Banknote, color: 'text-green-600', bg: 'bg-green-100' },
    { name: 'Active Routes', value: data.summary.routes, icon: Map, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Registered Drivers', value: data.summary.drivers, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
    { name: 'Active Matatus', value: data.summary.matatus, icon: Bus, color: 'text-orange-600', bg: 'bg-orange-100' },
    { name: 'Avg Rating', value: data.summary.averageRating || 'N/A', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    { name: 'Payout Schedules', value: data.summary.payoutSchedules, icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-100' },
  ];

  // Prepare chart data (top 5 matatus by revenue)
  const chartData = [...data.matatus]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map(m => ({
      name: m.plateNumber,
      revenue: m.revenue
    }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
      {DEMO_MODE && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Demo mode: sample data only. This overview does not connect to the backend or a device.
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item) => (
          <div key={item.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`rounded-md p-3 ${item.bg}`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{item.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Matatus Chart */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Top Performing Matatus</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [`Ksh ${value}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Payouts */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Upcoming Payouts</h2>
          <div className="overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {data.payoutSchedules.slice(0, 5).map((payout: any) => (
                <li key={payout.id} className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {payout.driver?.name || 'Unknown Driver'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {payout.matatu?.plateNumber || payout.route?.name || 'General'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">
                        Ksh {payout.payoutAmount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(payout.nextPayoutAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
              {data.payoutSchedules.length === 0 && (
                <li className="py-4 text-sm text-gray-500 text-center">No upcoming payouts</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
