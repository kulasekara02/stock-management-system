import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Visibility, Edit, Receipt } from '@mui/icons-material';
import { salesOrdersApi } from '@/api/sales-orders.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ISalesOrder } from '@stock-management/shared';
import { SOForm } from './SOForm';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'info',
  PROCESSING: 'primary',
  PARTIALLY_DELIVERED: 'secondary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

export const SOListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['sales-orders', page + 1, rowsPerPage, search],
    queryFn: () => salesOrdersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const columns = [
    { id: 'orderNumber', label: 'SO Number', minWidth: 120 },
    { id: 'customer.name' as keyof ISalesOrder, label: 'Customer', minWidth: 180, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'warehouse.name' as keyof ISalesOrder, label: 'Warehouse', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'orderDate', label: 'Order Date', minWidth: 110, format: (value: unknown) => value ? new Date(value as string).toLocaleDateString() : '-' },
    { id: 'requiredDate', label: 'Required Date', minWidth: 110, format: (value: unknown) => value ? new Date(value as string).toLocaleDateString() : '-' },
    { id: 'totalAmount', label: 'Total', minWidth: 100, align: 'right' as const, format: (value: unknown) => `$${Number(value).toFixed(2)}` },
    { id: 'status', label: 'Status', minWidth: 130, format: (value: unknown) => (
      <Chip label={String(value).replace(/_/g, ' ')} color={statusColors[value as string] || 'default'} size="small" />
    )},
    { id: 'actions' as keyof ISalesOrder, label: 'Actions', minWidth: 100, align: 'center' as const, format: (_: unknown, row: ISalesOrder) => (
      <Box>
        <Tooltip title="View"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/sales-orders/${row.id}`); }}><Visibility /></IconButton></Tooltip>
        {row.status === 'DRAFT' && (
          <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/sales-orders/${row.id}/edit`); }}><Edit /></IconButton></Tooltip>
        )}
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Sales Orders"
        subtitle="Manage customer sales orders"
        action={{ label: 'Create SO', onClick: () => setFormOpen(true) }}
        icon={<Receipt />}
      />
      <DataTable
        columns={columns}
        data={data?.items || []}
        totalCount={data?.meta.totalItems || 0}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rpp) => { setRowsPerPage(rpp); setPage(0); }}
        onSearch={setSearch}
        onRowClick={(row) => navigate(`/sales-orders/${row.id}`)}
        loading={isLoading}
        searchPlaceholder="Search by SO number or customer..."
      />
      <SOForm open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
};
