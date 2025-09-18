import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Link,
  Analytics,
  Timeline,
  PieChart,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Pie, Cell } from 'recharts';
import { MockApiAdapter } from '../api';
import { formatExpiryDate, getTimeLeft, formatTimeAgo } from '../utils/time';
import { extractDomain } from '../utils/url';

interface StatsPageProps {
  api: MockApiAdapter;
}

const StatsPage: React.FC<StatsPageProps> = ({ api }) => {
  const [urls, setUrls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    loadUrls();
  }, []);

  const loadUrls = async () => {
    try {
      const allUrls = await api.getAllUrls();
      setUrls(allUrls);
    } catch (error) {
      console.error('Failed to load URLs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    const last7Days = urls.flatMap(url => 
      url.clickEvents
        .filter((event: any) => event.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000)
        .map((event: any) => ({
          date: new Date(event.timestamp).toLocaleDateString(),
          clicks: 1,
        }))
    );

    const dailyCounts = last7Days.reduce((acc, item) => {
      acc[item.date] = (acc[item.date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(dailyCounts).map(([date, clicks]) => ({
      date,
      clicks,
    }));
  };

  const getSourceData = () => {
    const sources = urls.flatMap(url => 
      url.clickEvents.map((event: any) => event.source)
    );

    const sourceCounts = sources.reduce((acc, source) => {
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(sourceCounts).map(([source, count]) => ({
      name: source,
      value: count,
    }));
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <Container maxWidth="lg">
        <LinearProgress />
      </Container>
    );
  }

  if (urls.length === 0) {
    return (
      <Container maxWidth="lg">
        <Box textAlign="center" py={8}>
          <Analytics sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No analytics data yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create some short URLs and generate traffic to see analytics here.
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Analytics Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Link color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total URLs</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {urls.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Analytics color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total Clicks</Typography>
              </Box>
              <Typography variant="h4" color="secondary">
                {urls.reduce((total, url) => total + url.clicks, 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Timeline color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Active URLs</Typography>
              </Box>
              <Typography variant="h4" color="info.main">
                {urls.filter(url => !url.expiresAt || url.expiresAt > Date.now()).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PieChart color="success" sx={{ mr: 1 }} />
                <Typography variant="h6">Avg. Clicks</Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {Math.round(urls.reduce((total, url) => total + url.clicks, 0) / urls.length)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Clicks Over Time (Last 7 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="clicks" stroke="#1976d2" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Traffic Sources
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getSourceData()}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    {getSourceData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* URL List */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Short URLs
              </Typography>
              
              <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)} sx={{ mb: 2 }}>
                <Tab label="Summary" />
                <Tab label="Click Events" />
              </Tabs>

              {activeTab === 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Short URL</TableCell>
                        <TableCell>Destination</TableCell>
                        <TableCell>Clicks</TableCell>
                        <TableCell>Created</TableCell>
                        <TableCell>Expires</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {urls.map((url) => (
                        <TableRow key={url.id}>
                          <TableCell>
                            <Typography variant="body2" fontFamily="monospace">
                              {url.shortcode}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                              {extractDomain(url.longUrl)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={url.clicks}
                              size="small"
                              color={url.clicks > 0 ? 'primary' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatTimeAgo(url.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {getTimeLeft(url.expiresAt)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={url.expiresAt > Date.now() ? 'Active' : 'Expired'}
                              size="small"
                              color={url.expiresAt > Date.now() ? 'success' : 'error'}
                              variant="outlined"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {activeTab === 1 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Short URL</TableCell>
                        <TableCell>Referrer</TableCell>
                        <TableCell>Source</TableCell>
                        <TableCell>Location</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {urls.flatMap(url =>
                        url.clickEvents.map((event: any) => (
                          <TableRow key={event.id}>
                            <TableCell>
                              {new Date(event.timestamp).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontFamily="monospace">
                                {url.shortcode}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              {event.referrer || 'Direct'}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={event.source}
                                size="small"
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>
                              {event.geoLocation?.country || 'Unknown'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StatsPage;