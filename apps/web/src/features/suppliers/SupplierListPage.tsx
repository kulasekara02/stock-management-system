import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Edit, Delete, LocalShipping } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { suppliersApi } from '@/api/suppliers.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ISupplier } from '@stock-management/shared';
import { SupplierForm } from './SupplierForm';

export const SupplierListPage = () => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ISupplier | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['suppliers', page + 1, rowsPerPage, search],
    queryFn: () => suppliersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: suppliersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      enqueueSnackbar('Supplier deleted', { variant: 'success' });
      setDeleteId(null);
    },
    onError: () => enqueueSnackbar('Failed to delete supplier', { variant: 'error' }),
  });

  const handleEdit = (supplier: ISupplier) => {
    setEditItem(supplier);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditItem(undefined);
  };

  const columns = [
    { id: 'code', label: 'Code', minWidth: 100 },
    { id: 'name', label: 'Name', minWidth: 200 },
    { id: 'contactPerson', label: 'Contact', minWidth: 150, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'email', label: 'Email', minWidth: 180, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'phone', label: 'Phone', minWidth: 120, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'isActive', label: 'Status', minWidth: 100, format: (value: unknown) => (
      <Chip label={value ? 'Active' : 'Inactive'} color={value ? 'success' : 'default'} size="small" />
    )},
    { id: 'actions' as keyof ISupplier, label: 'Actions', minWidth: 100, align: 'center' as const, format: (_: unknown, row: ISupplier) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Edit /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }}><Delete /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Suppliers"
        subtitle="Manage your suppliers"
        action={{ label: 'Add Supplier', onClick: () => setFormOpen(true) }}
        icon={<LocalShipping />}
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
        searchPlaceholder="Search by code, name, or contact..."
      />
      <SupplierForm open={formOpen} onClose={handleCloseForm} supplier={editItem} />
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Supplier"
        message="Are you sure you want to delete this supplier? This action cannot be undone."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};
