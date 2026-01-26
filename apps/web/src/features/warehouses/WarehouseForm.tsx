import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, FormControlLabel, Checkbox, MenuItem } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { warehousesApi } from '@/api/warehouses.api';
import { IWarehouse, WarehouseType } from '@stock-management/shared';

const schema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  type: z.nativeEnum(WarehouseType),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  isActive: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface WarehouseFormProps {
  open: boolean;
  onClose: () => void;
  warehouse?: IWarehouse;
}

export const WarehouseForm = ({ open, onClose, warehouse }: WarehouseFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: warehouse || { isActive: true, type: WarehouseType.MAIN },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => warehouse ? warehousesApi.update(warehouse.id, data) : warehousesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      enqueueSnackbar(warehouse ? 'Warehouse updated' : 'Warehouse created', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Operation failed', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>{warehouse ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}><TextField {...register('code')} label="Code" fullWidth error={!!errors.code} helperText={errors.code?.message} /></Grid>
            <Grid item xs={4}><TextField {...register('name')} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} /></Grid>
            <Grid item xs={4}>
              <TextField {...register('type')} label="Type" fullWidth select error={!!errors.type} helperText={errors.type?.message}>
                {Object.values(WarehouseType).map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}><TextField {...register('address')} label="Address" fullWidth multiline rows={2} /></Grid>
            <Grid item xs={6}><TextField {...register('city')} label="City" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('state')} label="State/Province" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('country')} label="Country" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('postalCode')} label="Postal Code" fullWidth /></Grid>
            <Grid item xs={12}><TextField {...register('contactPerson')} label="Contact Person" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('phone')} label="Phone" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('email')} label="Email" fullWidth error={!!errors.email} helperText={errors.email?.message} /></Grid>
            <Grid item xs={12}><FormControlLabel control={<Checkbox {...register('isActive')} defaultChecked={warehouse?.isActive ?? true} />} label="Active" /></Grid>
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
