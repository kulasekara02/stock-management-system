import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Autocomplete, Typography } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { inventoryApi } from '@/api/inventory.api';
import { warehousesApi } from '@/api/warehouses.api';
import { itemsApi } from '@/api/items.api';

const lineItemSchema = z.object({
  itemId: z.string().min(1, 'Item is required'),
  quantity: z.number().min(0, 'Quantity must be positive'),
  unitCost: z.number().min(0, 'Cost must be positive'),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(),
});

const schema = z.object({
  warehouseId: z.string().min(1, 'Warehouse is required'),
  effectiveDate: z.string().min(1, 'Date is required'),
  notes: z.string().optional(),
  items: z.array(lineItemSchema).min(1, 'At least one item is required'),
});

type FormData = z.infer<typeof schema>;

interface OpeningStockFormProps {
  open: boolean;
  onClose: () => void;
}

export const OpeningStockForm = ({ open, onClose }: OpeningStockFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [itemSearch, setItemSearch] = useState('');

  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });
  const { data: items } = useQuery({ queryKey: ['items-search', itemSearch], queryFn: () => itemsApi.getAll({ search: itemSearch, limit: 50 }) });

  const { control, register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      effectiveDate: new Date().toISOString().split('T')[0],
      items: [{ itemId: '', quantity: 0, unitCost: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const mutation = useMutation({
    mutationFn: inventoryApi.openingStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] });
      queryClient.invalidateQueries({ queryKey: ['stock-levels'] });
      enqueueSnackbar('Opening stock recorded successfully', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to record opening stock', { variant: 'error' }),
  });

  const watchItems = watch('items');

  const handleItemSelect = (index: number, item: any) => {
    if (item) {
      setValue(`items.${index}.itemId`, item.id);
      setValue(`items.${index}.unitCost`, item.costPrice || 0);
    }
  };

  const calculateTotalValue = () => {
    return watchItems.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Record Opening Stock</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 1 }}>
            Use this form to initialize stock levels for a warehouse. This is typically used when setting up the system for the first time or when taking over inventory from another system.
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6}>
              <TextField {...register('warehouseId')} label="Warehouse" fullWidth select error={!!errors.warehouseId} helperText={errors.warehouseId?.message}>
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField {...register('effectiveDate')} label="Effective Date" type="date" fullWidth InputLabelProps={{ shrink: true }} error={!!errors.effectiveDate} helperText={errors.effectiveDate?.message} />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} />
            </Grid>
          </Grid>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Item</TableCell>
                  <TableCell align="right" width={100}>Quantity</TableCell>
                  <TableCell align="right" width={120}>Unit Cost</TableCell>
                  <TableCell width={120}>Batch #</TableCell>
                  <TableCell width={140}>Expiry</TableCell>
                  <TableCell align="right" width={120}>Total Value</TableCell>
                  <TableCell width={50}></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => (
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
                        inputProps={{ min: 0 }}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        {...register(`items.${index}.unitCost`, { valueAsNumber: true })}
                        type="number"
                        size="small"
                        fullWidth
                        inputProps={{ min: 0, step: 0.01 }}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        {...register(`items.${index}.batchNumber`)}
                        size="small"
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        {...register(`items.${index}.expiryDate`)}
                        type="date"
                        size="small"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      ${((watchItems[index]?.quantity || 0) * (watchItems[index]?.unitCost || 0)).toFixed(2)}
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
                  <TableCell colSpan={7}>
                    <Button startIcon={<Add />} size="small" onClick={() => append({ itemId: '', quantity: 0, unitCost: 0 })}>
                      Add Item
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={5} align="right"><strong>Total Value</strong></TableCell>
                  <TableCell align="right"><strong>${calculateTotalValue().toFixed(2)}</strong></TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          {errors.items && <Typography color="error" variant="caption">{errors.items.message}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>{mutation.isPending ? 'Processing...' : 'Record Opening Stock'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
