import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Visibility, MoveDown } from '@mui/icons-material';
import { transfersApi } from '@/api/transfers.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { IStockTransfer } from '@stock-management/shared';

type ITransfer = IStockTransfer;
import { TransferForm } from './TransferForm';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'info',
  IN_TRANSIT: 'primary',
  PARTIALLY_RECEIVED: 'secondary',
  RECEIVED: 'success',
  CANCELLED: 'error',
};

export const TransferListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['transfers', page + 1, rowsPerPage, search],
    queryFn: () => transfersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const columns = [
    { id: 'transferNumber', label: 'Transfer #', minWidth: 120 },
    { id: 'sourceWarehouse.name' as keyof ITransfer, label: 'From', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'destinationWarehouse.name' as keyof ITransfer, label: 'To', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'requestedDate', label: 'Date', minWidth: 110, format: (value: unknown) => value ? new Date(value as string).toLocaleDateString() : '-' },
    { id: 'items', label: 'Items', minWidth: 80, align: 'right' as const, format: (value: unknown) => Array.isArray(value) ? value.length : 0 },
    { id: 'status', label: 'Status', minWidth: 130, format: (value: unknown) => (
      <Chip label={String(value).replace(/_/g, ' ')} color={statusColors[value as string] || 'default'} size="small" />
    )},
    { id: 'actions' as keyof ITransfer, label: 'Actions', minWidth: 80, align: 'center' as const, format: (_: unknown, row: ITransfer) => (
      <Box>
        <Tooltip title="View"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/transfers/${row.id}`); }}><Visibility /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Stock Transfers"
        subtitle="Manage inter-warehouse transfers"
        action={{ label: 'Create Transfer', onClick: () => setFormOpen(true) }}
        icon={<MoveDown />}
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
        onRowClick={(row) => navigate(`/transfers/${row.id}`)}
        loading={isLoading}
        searchPlaceholder="Search by transfer number..."
      />
      <TransferForm open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
};
