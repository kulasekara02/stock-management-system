import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, FormControlLabel, Checkbox, MenuItem } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { itemsApi } from '@/api/items.api';

const schema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Name is required'),
  barcode: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  unitOfMeasure: z.string().min(1, 'Unit of measure is required'),
  unitPrice: z.number().min(0, 'Must be positive'),
  costPrice: z.number().min(0, 'Must be positive'),
  minStockLevel: z.number().min(0).optional(),
  reorderPoint: z.number().min(0).optional(),
  reorderQuantity: z.number().min(0).optional(),
  isBatchTracked: z.boolean(),
  hasExpiryDate: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface ItemFormProps {
  open: boolean;
  onClose: () => void;
  item?: FormData & { id: string };
}

export const ItemForm = ({ open, onClose, item }: ItemFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: itemsApi.getCategories });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: item || { unitOfMeasure: 'PCS', unitPrice: 0, costPrice: 0, isBatchTracked: false, hasExpiryDate: false },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => item ? itemsApi.update(item.id, data) : itemsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      enqueueSnackbar(item ? 'Item updated' : 'Item created', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Operation failed', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>{item ? 'Edit Item' : 'Add Item'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}><TextField {...register('sku')} label="SKU" fullWidth error={!!errors.sku} helperText={errors.sku?.message} /></Grid>
            <Grid item xs={6}><TextField {...register('barcode')} label="Barcode" fullWidth /></Grid>
            <Grid item xs={12}><TextField {...register('name')} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} /></Grid>
            <Grid item xs={12}><TextField {...register('description')} label="Description" fullWidth multiline rows={2} /></Grid>
            <Grid item xs={6}>
              <TextField {...register('categoryId')} label="Category" fullWidth select>
                <MenuItem value="">None</MenuItem>
                {categories?.map((cat) => <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}><TextField {...register('unitOfMeasure')} label="Unit of Measure" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('unitPrice', { valueAsNumber: true })} label="Unit Price" type="number" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('costPrice', { valueAsNumber: true })} label="Cost Price" type="number" fullWidth /></Grid>
            <Grid item xs={4}><TextField {...register('minStockLevel', { valueAsNumber: true })} label="Min Stock Level" type="number" fullWidth /></Grid>
            <Grid item xs={4}><TextField {...register('reorderPoint', { valueAsNumber: true })} label="Reorder Point" type="number" fullWidth /></Grid>
            <Grid item xs={4}><TextField {...register('reorderQuantity', { valueAsNumber: true })} label="Reorder Qty" type="number" fullWidth /></Grid>
            <Grid item xs={6}><FormControlLabel control={<Checkbox {...register('isBatchTracked')} />} label="Batch Tracked" /></Grid>
            <Grid item xs={6}><FormControlLabel control={<Checkbox {...register('hasExpiryDate')} />} label="Has Expiry Date" /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Save'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
