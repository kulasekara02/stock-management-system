import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Autocomplete, Typography } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { purchaseOrdersApi } from '@/api/purchase-orders.api';
import { suppliersApi } from '@/api/suppliers.api';
import { warehousesApi } from '@/api/warehouses.api';
import { itemsApi } from '@/api/items.api';

const lineItemSchema = z.object({
  itemId: z.string().min(1, 'Item is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Price must be positive'),
});

const schema = z.object({
  supplierId: z.string().min(1, 'Supplier is required'),
  warehouseId: z.string().min(1, 'Warehouse is required'),
  expectedDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(lineItemSchema).min(1, 'At least one item is required'),
});

type FormData = z.infer<typeof schema>;

interface POFormProps {
  open: boolean;
  onClose: () => void;
}

export const POForm = ({ open, onClose }: POFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [itemSearch, setItemSearch] = useState('');

  const { data: suppliers } = useQuery({ queryKey: ['suppliers-list'], queryFn: () => suppliersApi.getAll({ limit: 100 }) });
  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });
  const { data: items } = useQuery({ queryKey: ['items-search', itemSearch], queryFn: () => itemsApi.getAll({ search: itemSearch, limit: 50 }) });

  const { control, register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { items: [{ itemId: '', quantity: 1, unitPrice: 0 }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const mutation = useMutation({
    mutationFn: purchaseOrdersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      enqueueSnackbar('Purchase order created', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to create purchase order', { variant: 'error' }),
  });

  const watchItems = watch('items');

  const calculateTotal = () => {
    return watchItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const handleItemSelect = (index: number, item: any) => {
    if (item) {
      setValue(`items.${index}.itemId`, item.id);
      setValue(`items.${index}.unitPrice`, item.costPrice || 0);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Create Purchase Order</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <TextField {...register('supplierId')} label="Supplier" fullWidth select error={!!errors.supplierId} helperText={errors.supplierId?.message}>
                {suppliers?.items?.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField {...register('warehouseId')} label="Destination Warehouse" fullWidth select error={!!errors.warehouseId} helperText={errors.warehouseId?.message}>
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField {...register('expectedDate')} label="Expected Date" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} />
            </Grid>

            <Grid item xs={12}>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell align="right" width={120}>Quantity</TableCell>
                      <TableCell align="right" width={140}>Unit Price</TableCell>
                      <TableCell align="right" width={140}>Total</TableCell>
                      <TableCell width={60}></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell>
                          <Controller
                            control={control}
                            name={`items.${index}.itemId`}
                            render={({ field: { onChange: _onChange, value: _value } }) => (
                              <Autocomplete
                                options={items?.items || []}
                                getOptionLabel={(opt) => `${opt.sku} - ${opt.name}`}
                                onInputChange={(_, val) => setItemSearch(val)}
                                onChange={(_, item) => handleItemSelect(index, item)}
                                renderInput={(params) => (
                                  <TextField {...params} size="small" placeholder="Search item..." error={!!errors.items?.[index]?.itemId} />
                                )}
                                size="small"
                              />
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                            type="number"
                            size="small"
                            fullWidth
                            inputProps={{ min: 1 }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                            type="number"
                            size="small"
                            fullWidth
                            inputProps={{ min: 0, step: 0.01 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          ${((watchItems[index]?.quantity || 0) * (watchItems[index]?.unitPrice || 0)).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {fields.length > 1 && (
                            <IconButton size="small" color="error" onClick={() => remove(index)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Button startIcon={<Add />} size="small" onClick={() => append({ itemId: '', quantity: 1, unitPrice: 0 })}>
                          Add Item
                        </Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={3} align="right"><strong>Total</strong></TableCell>
                      <TableCell align="right"><strong>${calculateTotal().toFixed(2)}</strong></TableCell>
                      <TableCell />
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
              {errors.items && <Typography color="error" variant="caption">{errors.items.message}</Typography>}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>{mutation.isPending ? 'Creating...' : 'Create'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
