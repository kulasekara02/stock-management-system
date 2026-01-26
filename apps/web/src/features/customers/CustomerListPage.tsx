import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Edit, Delete, People } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { customersApi } from '@/api/customers.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ICustomer } from '@stock-management/shared';
import { CustomerForm } from './CustomerForm';

export const CustomerListPage = () => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ICustomer | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page + 1, rowsPerPage, search],
    queryFn: () => customersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: customersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      enqueueSnackbar('Customer deleted', { variant: 'success' });
      setDeleteId(null);
    },
    onError: () => enqueueSnackbar('Failed to delete customer', { variant: 'error' }),
  });

  const handleEdit = (customer: ICustomer) => {
    setEditItem(customer);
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
    { id: 'actions' as keyof ICustomer, label: 'Actions', minWidth: 100, align: 'center' as const, format: (_: unknown, row: ICustomer) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Edit /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }}><Delete /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Customers"
        subtitle="Manage your customers"
        action={{ label: 'Add Customer', onClick: () => setFormOpen(true) }}
        icon={<People />}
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
      <CustomerForm open={formOpen} onClose={handleCloseForm} customer={editItem} />
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? This action cannot be undone."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};
