import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Edit, Delete, LocationOn } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { warehousesApi } from '@/api/warehouses.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IWarehouse } from '@stock-management/shared';
import { WarehouseForm } from './WarehouseForm';

export const WarehouseListPage = () => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<IWarehouse | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['warehouses', page + 1, rowsPerPage, search],
    queryFn: () => warehousesApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: warehousesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      enqueueSnackbar('Warehouse deleted', { variant: 'success' });
      setDeleteId(null);
    },
    onError: () => enqueueSnackbar('Failed to delete warehouse', { variant: 'error' }),
  });

  const handleEdit = (warehouse: IWarehouse) => {
    setEditItem(warehouse);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditItem(undefined);
  };

  const columns = [
    { id: 'code', label: 'Code', minWidth: 100 },
    { id: 'name', label: 'Name', minWidth: 200 },
    { id: 'address', label: 'Address', minWidth: 250, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'contactPerson', label: 'Contact', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'phone', label: 'Phone', minWidth: 120, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'isActive', label: 'Status', minWidth: 100, format: (value: unknown) => (
      <Chip label={value ? 'Active' : 'Inactive'} color={value ? 'success' : 'default'} size="small" />
    )},
    { id: 'actions' as keyof IWarehouse, label: 'Actions', minWidth: 100, align: 'center' as const, format: (_: unknown, row: IWarehouse) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Edit /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }}><Delete /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Warehouses"
        subtitle="Manage your warehouse locations"
        action={{ label: 'Add Warehouse', onClick: () => setFormOpen(true) }}
        icon={<LocationOn />}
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
        loading={isLoading}
        searchPlaceholder="Search by code or name..."
      />
      <WarehouseForm open={formOpen} onClose={handleCloseForm} warehouse={editItem} />
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Warehouse"
        message="Are you sure you want to delete this warehouse? This action cannot be undone."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};
