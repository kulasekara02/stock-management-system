import { Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PieChart } from '@/components/charts/PieChart';
import { dashboardApi } from '@/api/dashboard.api';

// StockValueByWarehouse type from dashboard API

export const StockValueChart = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'stock-value-by-warehouse'],
    queryFn: dashboardApi.getStockValueByWarehouse,
  });

  if (isLoading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Stock Value by Warehouse</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 250 }}>
            <Skeleton variant="circular" width={200} height={200} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  const chartData = (data || []).map((item) => ({
    name: item.warehouseName,
    value: item.totalValue,
  }));

  const totalValue = chartData.reduce((sum: number, item: { value: number }) => sum + item.value, 0);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Stock Value by Warehouse</Typography>
          <Typography variant="body2" color="text.secondary">
            Total: ${totalValue.toLocaleString()}
          </Typography>
        </Box>
        <PieChart data={chartData} />
      </CardContent>
    </Card>
  );
};
