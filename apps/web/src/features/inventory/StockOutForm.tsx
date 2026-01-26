import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Autocomplete, Typography, Box } from '@mui/material';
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
  reason: z.string().min(1, 'Reason is required'),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface StockOutFormProps {
  open: boolean;
  onClose: () => void;
}

export const StockOutForm = ({ open, onClose }: StockOutFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [itemSearch, setItemSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');

  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });
  const { data: items } = useQuery({ queryKey: ['items-search', itemSearch], queryFn: () => itemsApi.getAll({ search: itemSearch, limit: 50 }) });

  const { data: stockLevel } = useQuery({
    queryKey: ['stock-level', selectedItem?.id, selectedWarehouse],
    queryFn: () => inventoryApi.getStockLevel(selectedItem.id, selectedWarehouse),
    enabled: !!selectedItem?.id && !!selectedWarehouse,
  });

  const { control, register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: 1, reason: '' },
  });

  watch('warehouseId'); // Watch for potential future use

  const mutation = useMutation({
    mutationFn: inventoryApi.stockOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] });
      queryClient.invalidateQueries({ queryKey: ['stock-levels'] });
      enqueueSnackbar('Stock out recorded successfully', { variant: 'success' });
      reset();
      setSelectedItem(null);
      setSelectedWarehouse('');
      onClose();
    },
    onError: (error: any) => enqueueSnackbar(error?.response?.data?.message || 'Failed to record stock out', { variant: 'error' }),
  });

  const handleItemSelect = (item: any) => {
    setSelectedItem(item);
    if (item) {
      setValue('itemId', item.id);
    }
  };

  const handleWarehouseChange = (warehouseId: string) => {
    setSelectedWarehouse(warehouseId);
    setValue('warehouseId', warehouseId);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Stock Out</DialogTitle>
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
              <TextField
                {...register('warehouseId')}
                label="Warehouse"
                fullWidth
                select
                error={!!errors.warehouseId}
                helperText={errors.warehouseId?.message}
                onChange={(e) => handleWarehouseChange(e.target.value)}
              >
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            {stockLevel && (
              <Grid item xs={12}>
                <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary">Available Stock</Typography>
                  <Typography variant="h6">{stockLevel.availableQuantity} {selectedItem?.unitOfMeasure}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    (Total: {stockLevel.quantity}, Reserved: {stockLevel.reservedQuantity || 0})
                  </Typography>
                </Box>
              </Grid>
            )}
            <Grid item xs={6}>
              <TextField
                {...register('quantity', { valueAsNumber: true })}
                label="Quantity"
                type="number"
                fullWidth
                error={!!errors.quantity}
                helperText={errors.quantity?.message}
                inputProps={{ min: 1, max: stockLevel?.availableQuantity || undefined }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField {...register('reason')} label="Reason" fullWidth select error={!!errors.reason} helperText={errors.reason?.message}>
                <MenuItem value="SALES">Sales</MenuItem>
                <MenuItem value="DAMAGE">Damage</MenuItem>
                <MenuItem value="EXPIRED">Expired</MenuItem>
                <MenuItem value="SAMPLE">Sample</MenuItem>
                <MenuItem value="INTERNAL_USE">Internal Use</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('referenceNumber')} label="Reference Number" fullWidth placeholder="SO-001, WO-123, etc." />
            </Grid>
            <Grid item xs={12}>
              <TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" color="secondary" disabled={mutation.isPending}>{mutation.isPending ? 'Processing...' : 'Record Stock Out'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
