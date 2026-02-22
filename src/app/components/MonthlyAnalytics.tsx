import { useMemo } from 'react';
import { Card } from './ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Music, Globe, TrendingUp } from 'lucide-react';

export interface RoyaltyData {
  date: string;
  platform: string;
  track: string;
  artist: string;
  country: string;
  streams: number;
  earnings: number;
}

interface MonthlyAnalyticsProps {
  data: RoyaltyData[];
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

export function MonthlyAnalytics({ data }: MonthlyAnalyticsProps) {
  const analytics = useMemo(() => {
    const totalEarnings = data.reduce((sum, item) => sum + item.earnings, 0);
    const totalStreams = data.reduce((sum, item) => sum + item.streams, 0);

    // Earnings by platform
    const platformEarnings = data.reduce((acc, item) => {
      acc[item.platform] = (acc[item.platform] || 0) + item.earnings;
      return acc;
    }, {} as Record<string, number>);

    const platformData = Object.entries(platformEarnings)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Earnings by track
    const trackEarnings = data.reduce((acc, item) => {
      acc[item.track] = (acc[item.track] || 0) + item.earnings;
      return acc;
    }, {} as Record<string, number>);

    const topTracks = Object.entries(trackEarnings)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    // Earnings by country
    const countryEarnings = data.reduce((acc, item) => {
      acc[item.country] = (acc[item.country] || 0) + item.earnings;
      return acc;
    }, {} as Record<string, number>);

    const topCountries = Object.entries(countryEarnings)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    const topPlatform = platformData[0];
    const topTrack = topTracks[0];
    const topCountry = topCountries[0];

    return {
      totalEarnings,
      totalStreams,
      platformData,
      topTracks,
      topCountries,
      topPlatform,
      topTrack,
      topCountry,
    };
  }, [data]);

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
              <p className="text-sm text-gray-500">Total Earnings</p>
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
              <p className="text-sm text-gray-500">Total Streams</p>
              <p className="text-2xl font-semibold">{formatNumber(analytics.totalStreams)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Music className="size-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Top Platform</p>
              <p className="text-xl font-semibold truncate">{analytics.topPlatform?.name || 'N/A'}</p>
              <p className="text-sm text-gray-500">{formatCurrency(analytics.topPlatform?.value || 0)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Globe className="size-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Top Country</p>
              <p className="text-xl font-semibold truncate">{analytics.topCountry?.name || 'N/A'}</p>
              <p className="text-sm text-gray-500">{formatCurrency(analytics.topCountry?.value || 0)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Earnings by Platform</h3>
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

        {/* Top Tracks */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Top 10 Tracks</h3>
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

        {/* Top Countries */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Top 10 Countries</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topCountries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `$${value.toFixed(0)}`} />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6" name="Earnings" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Track Details */}
      {analytics.topTrack && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Your Best Performing Track</h3>
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg">
            <p className="text-2xl font-semibold mb-2">{analytics.topTrack.name}</p>
            <p className="text-3xl font-bold text-purple-600">{formatCurrency(analytics.topTrack.value)}</p>
            <p className="text-sm text-gray-600 mt-2">
              This track generated the most revenue this month
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
