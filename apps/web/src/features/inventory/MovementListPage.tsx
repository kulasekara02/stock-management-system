import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Chip, MenuItem, TextField, Grid, Button } from '@mui/material';
import { SwapHoriz } from '@mui/icons-material';
import { inventoryApi } from '@/api/inventory.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { IStockMovement } from '@stock-management/shared';
import { StockInForm } from './StockInForm';
import { StockOutForm } from './StockOutForm';
import { OpeningStockForm } from './OpeningStockForm';

const typeColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  IN: 'success',
  OUT: 'error',
  TRANSFER_IN: 'info',
  TRANSFER_OUT: 'warning',
  ADJUSTMENT_IN: 'success',
  ADJUSTMENT_OUT: 'error',
  RETURN_IN: 'info',
  RETURN_OUT: 'warning',
  OPENING: 'primary',
  WRITE_OFF: 'secondary',
};

export const MovementListPage = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [stockInOpen, setStockInOpen] = useState(false);
  const [stockOutOpen, setStockOutOpen] = useState(false);
  const [openingStockOpen, setOpeningStockOpen] = useState(false);

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses-list'],
    queryFn: () => inventoryApi.getWarehouses(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['stock-movements', page + 1, rowsPerPage, search, warehouseFilter, typeFilter],
    queryFn: () => inventoryApi.getMovements({
      page: page + 1,
      limit: rowsPerPage,
      search,
      warehouseId: warehouseFilter || undefined,
      type: typeFilter || undefined,
    }),
  });

  const columns = [
    { id: 'createdAt', label: 'Date', minWidth: 120, format: (value: unknown) => new Date(value as string).toLocaleString() },
    { id: 'referenceNumber', label: 'Reference', minWidth: 120, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'item.sku' as keyof IStockMovement, label: 'SKU', minWidth: 100, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'item.name' as keyof IStockMovement, label: 'Item', minWidth: 180, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'warehouse.name' as keyof IStockMovement, label: 'Warehouse', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'type', label: 'Type', minWidth: 120, format: (value: unknown) => (
      <Chip label={String(value).replace(/_/g, ' ')} color={typeColors[value as string] || 'default'} size="small" />
    )},
    { id: 'quantity', label: 'Quantity', minWidth: 100, align: 'right' as const, format: (value: unknown, row: IStockMovement) => {
      const isPositive = ['IN', 'TRANSFER_IN', 'ADJUSTMENT_IN', 'RETURN_IN', 'OPENING'].includes(row.type);
      return (
        <Box sx={{ color: isPositive ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
          {isPositive ? '+' : '-'}{String(value)}
        </Box>
      );
    }},
    { id: 'batchNumber', label: 'Batch', minWidth: 100, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'createdBy.name' as keyof IStockMovement, label: 'By', minWidth: 120, format: (value: unknown) => String(value ?? '') || '-' },
  ];

  return (
    <Box>
      <PageHeader
        title="Stock Movements"
        subtitle="View all inventory transactions"
        icon={<SwapHoriz />}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={() => setStockInOpen(true)}>Stock In</Button>
            <Button variant="contained" color="secondary" onClick={() => setStockOutOpen(true)}>Stock Out</Button>
            <Button variant="outlined" onClick={() => setOpeningStockOpen(true)}>Opening Stock</Button>
          </Box>
        }
      />

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={3}>
          <TextField
            select
            label="Warehouse"
            value={warehouseFilter}
            onChange={(e) => { setWarehouseFilter(e.target.value); setPage(0); }}
            fullWidth
            size="small"
          >
            <MenuItem value="">All Warehouses</MenuItem>
            {warehouses?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField
            select
            label="Movement Type"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}
            fullWidth
            size="small"
          >
            <MenuItem value="">All Types</MenuItem>
            <MenuItem value="STOCK_IN">Stock In</MenuItem>
            <MenuItem value="STOCK_OUT">Stock Out</MenuItem>
            <MenuItem value="TRANSFER_IN">Transfer In</MenuItem>
            <MenuItem value="TRANSFER_OUT">Transfer Out</MenuItem>
            <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
            <MenuItem value="OPENING_STOCK">Opening Stock</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      <DataTable
        columns={columns}
        data={data?.items || []}
        totalCount={data?.meta.totalItems || 0}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rpp) => { setRowsPerPage(rpp); setPage(0); }}
        onSearch={setSearch}
        loading={isLoading}
        searchPlaceholder="Search by reference, SKU, or item name..."
      />

      <StockInForm open={stockInOpen} onClose={() => setStockInOpen(false)} />
      <StockOutForm open={stockOutOpen} onClose={() => setStockOutOpen(false)} />
      <OpeningStockForm open={openingStockOpen} onClose={() => setOpeningStockOpen(false)} />
    </Box>
  );
};
