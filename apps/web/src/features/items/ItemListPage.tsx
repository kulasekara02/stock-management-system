import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Chip, Box, IconButton, Tooltip } from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { itemsApi } from '@/api/items.api';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { IItem } from '@stock-management/shared';
import { ItemForm } from './ItemForm';

export const ItemListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['items', page + 1, rowsPerPage, search],
    queryFn: () => itemsApi.getAll({ page: page + 1, limit: rowsPerPage, search }),
  });

  const columns = [
    { id: 'sku', label: 'SKU', minWidth: 100 },
    { id: 'name', label: 'Name', minWidth: 200 },
    { id: 'category.name' as keyof IItem, label: 'Category', minWidth: 120, format: (value: unknown) => String(value ?? '') || '-' },
    { id: 'unitOfMeasure', label: 'UoM', minWidth: 80 },
    { id: 'unitPrice', label: 'Unit Price', minWidth: 100, align: 'right' as const, format: (value: unknown) => `$${Number(value).toFixed(2)}` },
    { id: 'costPrice', label: 'Cost Price', minWidth: 100, align: 'right' as const, format: (value: unknown) => `$${Number(value).toFixed(2)}` },
    { id: 'isActive', label: 'Status', minWidth: 100, format: (value: unknown) => (
      <Chip label={value ? 'Active' : 'Inactive'} color={value ? 'success' : 'default'} size="small" />
    )},
    { id: 'actions' as keyof IItem, label: 'Actions', minWidth: 120, align: 'center' as const, format: (_: unknown, row: IItem) => (
      <Box>
        <Tooltip title="View"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/items/${row.id}`); }}><Visibility /></IconButton></Tooltip>
        <Tooltip title="Edit"><IconButton size="small"><Edit /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error"><Delete /></IconButton></Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <PageHeader title="Items" subtitle="Manage your inventory items" action={{ label: 'Add Item', onClick: () => setFormOpen(true) }} />
      <DataTable
        columns={columns}
        data={data?.items || []}
        totalCount={data?.meta.totalItems || 0}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rpp) => { setRowsPerPage(rpp); setPage(0); }}
        onSearch={setSearch}
        onRowClick={(row) => navigate(`/items/${row.id}`)}
        loading={isLoading}
        searchPlaceholder="Search by SKU, name, or barcode..."
      />
      <ItemForm open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
};
