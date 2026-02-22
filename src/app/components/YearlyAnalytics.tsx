import { useMemo } from 'react';
import { Card } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, TrendingUp, Calendar, Award } from 'lucide-react';
import { RoyaltyData } from './MonthlyAnalytics';

interface YearlyAnalyticsProps {
  data: RoyaltyData[];
  monthNames: string[];
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

export function YearlyAnalytics({ data, monthNames }: YearlyAnalyticsProps) {
  const analytics = useMemo(() => {
    const totalEarnings = data.reduce((sum, item) => sum + item.earnings, 0);
    const totalStreams = data.reduce((sum, item) => sum + item.streams, 0);

    // Group by month
    const monthlyEarnings: Record<string, { earnings: number; streams: number }> = {};
    
    data.forEach(item => {
      const month = item.date; // Assuming date represents the month
      if (!monthlyEarnings[month]) {
        monthlyEarnings[month] = { earnings: 0, streams: 0 };
      }
      monthlyEarnings[month].earnings += item.earnings;
      monthlyEarnings[month].streams += item.streams;
    });

    const monthlyData = monthNames.map((month, index) => ({
      month,
      earnings: monthlyEarnings[month]?.earnings || 0,
      streams: monthlyEarnings[month]?.streams || 0,
      monthIndex: index,
    }));

    // Earnings by platform (yearly)
    const platformEarnings = data.reduce((acc, item) => {
      acc[item.platform] = (acc[item.platform] || 0) + item.earnings;
      return acc;
    }, {} as Record<string, number>);

    const platformData = Object.entries(platformEarnings)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Earnings by track (yearly)
    const trackEarnings = data.reduce((acc, item) => {
      acc[item.track] = (acc[item.track] || 0) + item.earnings;
      return acc;
    }, {} as Record<string, number>);

    const topTracks = Object.entries(trackEarnings)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    // Find best and worst months
    const sortedMonths = [...monthlyData].sort((a, b) => b.earnings - a.earnings);
    const bestMonth = sortedMonths[0];
    const worstMonth = sortedMonths[sortedMonths.length - 1];

    // Calculate average monthly earnings
    const avgMonthlyEarnings = totalEarnings / monthNames.length;

    return {
      totalEarnings,
      totalStreams,
      monthlyData,
      platformData,
      topTracks,
      bestMonth,
      worstMonth,
      avgMonthlyEarnings,
    };
  }, [data, monthNames]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <DollarSign className="size-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Yearly Earnings</p>
              <p className="text-2xl font-semibold">{formatCurrency(analytics.totalEarnings)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="size-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Monthly</p>
              <p className="text-2xl font-semibold">{formatCurrency(analytics.avgMonthlyEarnings)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Calendar className="size-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Best Month</p>
              <p className="text-xl font-semibold">{analytics.bestMonth.month}</p>
              <p className="text-sm text-gray-500">{formatCurrency(analytics.bestMonth.earnings)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Award className="size-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Streams</p>
              <p className="text-2xl font-semibold">{formatNumber(analytics.totalStreams)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Monthly Earnings Trend */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Monthly Earnings Trend</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={analytics.monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `$${value.toFixed(0)}`} />
            <Tooltip 
              formatter={(value) => formatCurrency(value as number)}
              labelFormatter={(label) => `Month: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="earnings" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              name="Earnings"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Platform Distribution & Top Tracks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Yearly Earnings by Platform</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.platformData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.platformData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Top 10 Tracks (Yearly)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topTracks} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={(value) => `$${value.toFixed(0)}`} />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={120}
                tick={{ fontSize: 12 }}
              />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Monthly Streams Comparison */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Monthly Streams</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics.monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatNumber(value)} />
            <Tooltip formatter={(value) => formatNumber(value as number)} />
            <Legend />
            <Bar dataKey="streams" fill="#3b82f6" name="Streams" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Year Summary */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Year Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Best Performing Month</p>
            <p className="text-2xl font-semibold mb-1">{analytics.bestMonth.month}</p>
            <p className="text-3xl font-bold text-green-600">{formatCurrency(analytics.bestMonth.earnings)}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Top Track of the Year</p>
            <p className="text-xl font-semibold mb-1 truncate">{analytics.topTracks[0]?.name || 'N/A'}</p>
            <p className="text-3xl font-bold text-purple-600">{formatCurrency(analytics.topTracks[0]?.value || 0)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
