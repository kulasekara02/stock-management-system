import { Card, CardContent, Typography, Box, Skeleton, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart } from '@/components/charts/LineChart';
import { dashboardApi } from '@/api/dashboard.api';

type TimeRange = '7d' | '30d' | '90d';

export const MovementTrend = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'movements-trend', timeRange],
    queryFn: () => dashboardApi.getMovementsTrend(timeRange),
  });

  const handleTimeRangeChange = (_: React.MouseEvent<HTMLElement>, newRange: TimeRange | null) => {
    if (newRange) setTimeRange(newRange);
  };

  if (isLoading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Stock Movements Trend</Typography>
          <Skeleton variant="rectangular" height={300} />
        </CardContent>
      </Card>
    );
  }

  const chartData = data?.map(d => ({
    date: d.date,
    inbound: d.inQuantity,
    outbound: d.outQuantity,
  })) || [
    { date: 'Week 1', inbound: 120, outbound: 80 },
    { date: 'Week 2', inbound: 150, outbound: 95 },
    { date: 'Week 3', inbound: 100, outbound: 110 },
    { date: 'Week 4', inbound: 180, outbound: 120 },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Stock Movements Trend</Typography>
          <ToggleButtonGroup
            size="small"
            value={timeRange}
            exclusive
            onChange={handleTimeRangeChange}
          >
            <ToggleButton value="7d">7D</ToggleButton>
            <ToggleButton value="30d">30D</ToggleButton>
            <ToggleButton value="90d">90D</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <LineChart
          data={chartData}
          lines={[
            { dataKey: 'inbound', color: '#2e7d32', name: 'Inbound' },
            { dataKey: 'outbound', color: '#d32f2f', name: 'Outbound' },
          ]}
          xAxisKey="date"
        />
      </CardContent>
    </Card>
  );
};
