import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Visibility, Edit, ShoppingCart } from '@mui/icons-material';
import { purchaseOrdersApi } from '@/api/purchase-orders.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { IPurchaseOrder } from '@stock-management/shared';
import { POForm } from './POForm';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'info',
  ORDERED: 'primary',
  PARTIALLY_RECEIVED: 'secondary',
  RECEIVED: 'success',
  CANCELLED: 'error',
};

export const POListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['purchase-orders', page + 1, rowsPerPage, search],
    queryFn: () => purchaseOrdersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const columns = [
    { id: 'orderNumber', label: 'PO Number', minWidth: 120 },
    { id: 'supplier.name' as keyof IPurchaseOrder, label: 'Supplier', minWidth: 180, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'warehouse.name' as keyof IPurchaseOrder, label: 'Warehouse', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'orderDate', label: 'Order Date', minWidth: 110, format: (value: unknown) => value ? new Date(value as string).toLocaleDateString() : '-' },
    { id: 'expectedDeliveryDate', label: 'Expected', minWidth: 110, format: (value: unknown) => value ? new Date(value as string).toLocaleDateString() : '-' },
    { id: 'totalAmount', label: 'Total', minWidth: 100, align: 'right' as const, format: (value: unknown) => `$${Number(value).toFixed(2)}` },
    { id: 'status', label: 'Status', minWidth: 130, format: (value: unknown) => (
      <Chip label={String(value).replace(/_/g, ' ')} color={statusColors[value as string] || 'default'} size="small" />
    )},
    { id: 'actions' as keyof IPurchaseOrder, label: 'Actions', minWidth: 100, align: 'center' as const, format: (_: unknown, row: IPurchaseOrder) => (
      <Box>
        <Tooltip title="View"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/purchase-orders/${row.id}`); }}><Visibility /></IconButton></Tooltip>
        {row.status === 'DRAFT' && (
          <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/purchase-orders/${row.id}/edit`); }}><Edit /></IconButton></Tooltip>
        )}
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Purchase Orders"
        subtitle="Manage purchase orders from suppliers"
        action={{ label: 'Create PO', onClick: () => setFormOpen(true) }}
        icon={<ShoppingCart />}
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
        onRowClick={(row) => navigate(`/purchase-orders/${row.id}`)}
        loading={isLoading}
        searchPlaceholder="Search by PO number or supplier..."
      />
      <POForm open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
};
