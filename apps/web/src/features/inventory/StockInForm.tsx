import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Autocomplete } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { inventoryApi } from '@/api/inventory.api';
import { warehousesApi } from '@/api/warehouses.api';
import { itemsApi } from '@/api/items.api';

const schema = z.object({
  itemId: z.string().min(1, 'Item is required'),
  warehouseId: z.string().min(1, 'Warehouse is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitCost: z.number().min(0, 'Cost must be positive'),
  referenceNumber: z.string().optional(),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface StockInFormProps {
  open: boolean;
  onClose: () => void;
}

export const StockInForm = ({ open, onClose }: StockInFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [itemSearch, setItemSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });
  const { data: items } = useQuery({ queryKey: ['items-search', itemSearch], queryFn: () => itemsApi.getAll({ search: itemSearch, limit: 50 }) });

  const { control, register, handleSubmit, formState: { errors }, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: 1, unitCost: 0 },
  });

  const mutation = useMutation({
    mutationFn: inventoryApi.stockIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] });
      queryClient.invalidateQueries({ queryKey: ['stock-levels'] });
      enqueueSnackbar('Stock in recorded successfully', { variant: 'success' });
      reset();
      setSelectedItem(null);
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to record stock in', { variant: 'error' }),
  });

  const handleItemSelect = (item: any) => {
    setSelectedItem(item);
    if (item) {
      setValue('itemId', item.id);
      setValue('unitCost', item.costPrice || 0);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Stock In</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Controller
                control={control}
                name="itemId"
                render={({ field: _field }) => (
                  <Autocomplete
                    options={items?.items || []}
                    getOptionLabel={(opt) => `${opt.sku} - ${opt.name}`}
                    onInputChange={(_, val) => setItemSearch(val)}
                    onChange={(_, item) => handleItemSelect(item)}
                    renderInput={(params) => (
                      <TextField {...params} label="Item" error={!!errors.itemId} helperText={errors.itemId?.message} />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('warehouseId')} label="Warehouse" fullWidth select error={!!errors.warehouseId} helperText={errors.warehouseId?.message}>
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField {...register('quantity', { valueAsNumber: true })} label="Quantity" type="number" fullWidth error={!!errors.quantity} helperText={errors.quantity?.message} inputProps={{ min: 1 }} />
            </Grid>
            <Grid item xs={6}>
              <TextField {...register('unitCost', { valueAsNumber: true })} label="Unit Cost" type="number" fullWidth error={!!errors.unitCost} helperText={errors.unitCost?.message} inputProps={{ min: 0, step: 0.01 }} />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('referenceNumber')} label="Reference Number" fullWidth placeholder="GRN-001, INV-123, etc." />
            </Grid>
            {selectedItem?.isBatchTracked && (
              <Grid item xs={6}>
                <TextField {...register('batchNumber')} label="Batch Number" fullWidth />
              </Grid>
            )}
            {selectedItem?.hasExpiryDate && (
              <Grid item xs={6}>
                <TextField {...register('expiryDate')} label="Expiry Date" type="date" fullWidth InputLabelProps={{ shrink: true }} />
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>{mutation.isPending ? 'Processing...' : 'Record Stock In'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
