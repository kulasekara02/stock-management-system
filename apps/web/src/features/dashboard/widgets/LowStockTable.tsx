import { Card, CardContent, Typography, Box, Chip, Skeleton, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/components/common/DataTable';
import { dashboardApi } from '@/api/dashboard.api';

interface LowStockItem {
  id: string;
  sku: string;
  name: string;
  currentStock: number;
  minStock: number;
  warehouse: string;
  status: 'critical' | 'low';
}

const columns = [
  { id: 'sku', label: 'SKU', minWidth: 100 },
  { id: 'name', label: 'Item Name', minWidth: 150 },
  { id: 'warehouse', label: 'Warehouse', minWidth: 120 },
  {
    id: 'currentStock',
    label: 'Current',
    minWidth: 80,
    align: 'right' as const,
    format: (value: unknown) => Number(value).toLocaleString(),
  },
  {
    id: 'minStock',
    label: 'Min Level',
    minWidth: 80,
    align: 'right' as const,
    format: (value: unknown) => Number(value).toLocaleString(),
  },
  {
    id: 'status',
    label: 'Status',
    minWidth: 100,
    format: (_: unknown, row: LowStockItem) => (
      <Chip
        label={row.status === 'critical' ? 'Critical' : 'Low'}
        color={row.status === 'critical' ? 'error' : 'warning'}
        size="small"
      />
    ),
  },
];

export const LowStockTable = () => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'low-stock'],
    queryFn: () => dashboardApi.getLowStockItems(),
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Low Stock Items</Typography>
          <Skeleton variant="rectangular" height={200} />
        </CardContent>
      </Card>
    );
  }

  const items = (data || []) as LowStockItem[];

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Low Stock Items</Typography>
          <Button size="small" onClick={() => navigate('/inventory?filter=lowStock')}>
            View All
          </Button>
        </Box>
        {items.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">No low stock items</Typography>
          </Box>
        ) : (
          <DataTable<LowStockItem>
            columns={columns}
            data={items.slice(0, 5)}
            rowsPerPage={5}
            page={0}
            totalCount={items.length}
            onPageChange={() => {}}
            onRowsPerPageChange={() => {}}
          />
        )}
      </CardContent>
    </Card>
  );
};
