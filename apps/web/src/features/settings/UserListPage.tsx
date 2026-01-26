import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, IconButton, Tooltip, Chip, Avatar } from '@mui/material';
import { Edit, Delete, Person, Lock, LockOpen } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { usersApi } from '@/api/users.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IUser } from '@stock-management/shared';
import { UserForm } from './UserForm';

export const UserListPage = () => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<IUser | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', page + 1, rowsPerPage, search],
    queryFn: () => usersApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar('User deleted', { variant: 'success' });
      setDeleteId(null);
    },
    onError: () => enqueueSnackbar('Failed to delete user', { variant: 'error' }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => usersApi.update(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar('User status updated', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Failed to update user', { variant: 'error' }),
  });

  const handleEdit = (user: IUser) => {
    setEditUser(user);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditUser(undefined);
  };

  const columns = [
    {
      id: 'name', label: 'User', minWidth: 200, format: (_value: unknown, row: IUser) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            {String(row.firstName || '')[0]}{String(row.lastName || '')[0]}
          </Avatar>
          <Box>
            <Box>{row.firstName} {row.lastName}</Box>
            <Box sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{row.email}</Box>
          </Box>
        </Box>
      )
    },
    { id: 'username', label: 'Username', minWidth: 120 },
    { id: 'role.name' as keyof IUser, label: 'Role', minWidth: 120, format: (value: unknown) => (
      <Chip label={String(value ?? '') || '-'} size="small" variant="outlined" />
    )},
    { id: 'warehouse.name' as keyof IUser, label: 'Warehouse', minWidth: 150, format: (value: unknown) => String(value ?? '') || 'All' },
    { id: 'lastLogin', label: 'Last Login', minWidth: 140, format: (value: unknown) => value ? new Date(value as string).toLocaleString() : 'Never' },
    { id: 'isActive', label: 'Status', minWidth: 100, format: (value: unknown) => (
      <Chip label={value ? 'Active' : 'Inactive'} color={value ? 'success' : 'default'} size="small" />
    )},
    { id: 'actions' as keyof IUser, label: 'Actions', minWidth: 130, align: 'center' as const, format: (_: unknown, row: IUser) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Edit /></IconButton></Tooltip>
        <Tooltip title={row.isActive ? 'Deactivate' : 'Activate'}>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); toggleStatusMutation.mutate({ id: row.id, isActive: !row.isActive }); }}>
            {row.isActive ? <Lock /> : <LockOpen />}
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }}><Delete /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader
        title="Users"
        subtitle="Manage system users and access"
        action={{ label: 'Add User', onClick: () => setFormOpen(true) }}
        icon={<Person />}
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
        searchPlaceholder="Search by name, username, or email..."
      />
      <UserForm open={formOpen} onClose={handleCloseForm} user={editUser} />
      <ConfirmDialog
        open={!!deleteId}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};
