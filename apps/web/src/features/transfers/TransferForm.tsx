import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Autocomplete, Typography, Box } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { transfersApi } from '@/api/transfers.api';
import { warehousesApi } from '@/api/warehouses.api';
import { itemsApi } from '@/api/items.api';
import { inventoryApi } from '@/api/inventory.api';

const lineItemSchema = z.object({
  itemId: z.string().min(1, 'Item is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

const schema = z.object({
  sourceWarehouseId: z.string().min(1, 'Source warehouse is required'),
  destinationWarehouseId: z.string().min(1, 'Destination warehouse is required'),
  transferDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(lineItemSchema).min(1, 'At least one item is required'),
}).refine(data => data.sourceWarehouseId !== data.destinationWarehouseId, {
  message: 'Source and destination warehouses must be different',
  path: ['destinationWarehouseId'],
});

type FormData = z.infer<typeof schema>;

interface TransferFormProps {
  open: boolean;
  onClose: () => void;
}

export const TransferForm = ({ open, onClose }: TransferFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [itemSearch, setItemSearch] = useState('');

  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });
  const { data: items } = useQuery({ queryKey: ['items-search', itemSearch], queryFn: () => itemsApi.getAll({ search: itemSearch, limit: 50 }) });

  const { control, register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      transferDate: new Date().toISOString().split('T')[0],
      items: [{ itemId: '', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const watchSourceWarehouse = watch('sourceWarehouseId');
  const watchItems = watch('items');

  const { data: stockLevels } = useQuery({
    queryKey: ['stock-levels', watchSourceWarehouse],
    queryFn: () => inventoryApi.getStockLevels(watchSourceWarehouse),
    enabled: !!watchSourceWarehouse,
  });

  const mutation = useMutation({
    mutationFn: transfersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      enqueueSnackbar('Transfer created successfully', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to create transfer', { variant: 'error' }),
  });

  const handleItemSelect = (index: number, item: any) => {
    if (item) {
      setValue(`items.${index}.itemId`, item.id);
    }
  };

  const getAvailableStock = (itemId: string) => {
    const level = stockLevels?.find((l: any) => l.itemId === itemId);
    return level?.availableQuantity || 0;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Create Stock Transfer</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <TextField {...register('sourceWarehouseId')} label="Source Warehouse" fullWidth select error={!!errors.sourceWarehouseId} helperText={errors.sourceWarehouseId?.message}>
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField {...register('destinationWarehouseId')} label="Destination Warehouse" fullWidth select error={!!errors.destinationWarehouseId} helperText={errors.destinationWarehouseId?.message}>
                {warehouses?.items?.filter((w) => w.id !== watchSourceWarehouse).map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField {...register('transferDate')} label="Transfer Date" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} />
            </Grid>

            <Grid item xs={12}>
              {!watchSourceWarehouse && (
                <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1, mb: 2 }}>
                  <Typography variant="body2">Select a source warehouse to see available stock</Typography>
                </Box>
              )}

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell align="right" width={120}>Available</TableCell>
                      <TableCell align="right" width={120}>Transfer Qty</TableCell>
                      <TableCell width={60}></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fields.map((field, index) => {
                      const itemId = watchItems[index]?.itemId;
                      const availableStock = getAvailableStock(itemId);

                      return (
                        <TableRow key={field.id}>
                          <TableCell>
                            <Controller
                              control={control}
                              name={`items.${index}.itemId`}
                              render={({ field: _field }) => (
                                <Autocomplete
                                  options={items?.items || []}
                                  getOptionLabel={(opt) => `${opt.sku} - ${opt.name}`}
                                  onInputChange={(_, val) => setItemSearch(val)}
                                  onChange={(_, item) => handleItemSelect(index, item)}
                                  renderInput={(params) => (
                                    <TextField {...params} size="small" placeholder="Search item..." error={!!errors.items?.[index]?.itemId} />
                                  )}
                                  size="small"
                                  disabled={!watchSourceWarehouse}
                                />
                              )}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography color={availableStock > 0 ? 'success.main' : 'error.main'}>
                              {availableStock}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <TextField
                              {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                              type="number"
                              size="small"
                              fullWidth
                              inputProps={{ min: 1, max: availableStock || undefined }}
                              error={!!errors.items?.[index]?.quantity}
                            />
                          </TableCell>
                          <TableCell>
                            {fields.length > 1 && (
                              <IconButton size="small" color="error" onClick={() => remove(index)}>
                                <Delete fontSize="small" />
                              </IconButton>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Button startIcon={<Add />} size="small" onClick={() => append({ itemId: '', quantity: 1 })} disabled={!watchSourceWarehouse}>
                          Add Item
                        </Button>
                      </TableCell>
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
          <Button type="submit" variant="contained" disabled={mutation.isPending}>{mutation.isPending ? 'Creating...' : 'Create Transfer'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
