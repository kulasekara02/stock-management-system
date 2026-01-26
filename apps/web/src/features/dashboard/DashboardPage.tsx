import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { Inventory, Warning, TrendingUp, Assignment } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard.api';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { LineChart } from '@/components/charts/LineChart';
import { PieChart } from '@/components/charts/PieChart';

const KPICard = ({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: string }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography color="text.secondary" variant="body2" gutterBottom>{title}</Typography>
          <Typography variant="h4" fontWeight="bold">{value}</Typography>
        </Box>
        <Box sx={{ bgcolor: `${color}.light`, p: 1.5, borderRadius: 2 }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export const DashboardPage = () => {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: dashboardApi.getSummary,
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="Overview of your stock management system" />

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Total Items" value={summary?.totalItems || 0} icon={<Inventory sx={{ color: 'primary.main' }} />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Stock Value" value={`$${(summary?.totalStockValue || 0).toLocaleString()}`} icon={<TrendingUp sx={{ color: 'success.main' }} />} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Low Stock Items" value={summary?.lowStockCount || 0} icon={<Warning sx={{ color: 'warning.main' }} />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Pending Approvals" value={summary?.pendingApprovals || 0} icon={<Assignment sx={{ color: 'error.main' }} />} color="error" />
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Stock Movements (Last 30 Days)</Typography>
              <LineChart
                data={[
                  { date: 'Week 1', inbound: 120, outbound: 80 },
                  { date: 'Week 2', inbound: 150, outbound: 95 },
                  { date: 'Week 3', inbound: 100, outbound: 110 },
                  { date: 'Week 4', inbound: 180, outbound: 120 },
                ]}
                lines={[
                  { dataKey: 'inbound', color: '#2e7d32', name: 'Inbound' },
                  { dataKey: 'outbound', color: '#d32f2f', name: 'Outbound' },
                ]}
                xAxisKey="date"
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Stock Value by Warehouse</Typography>
              <PieChart
                data={[
                  { name: 'Main Warehouse', value: 45000 },
                  { name: 'Distribution', value: 28000 },
                  { name: 'Retail Store', value: 15000 },
                ]}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
