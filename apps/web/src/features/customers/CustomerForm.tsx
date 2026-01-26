import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, FormControlLabel, Checkbox, MenuItem } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { customersApi } from '@/api/customers.api';
import { ICustomer, CustomerType } from '@stock-management/shared';

const schema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  type: z.nativeEnum(CustomerType),
  contactPerson: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  taxId: z.string().optional(),
  creditLimit: z.number().min(0).optional(),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface CustomerFormProps {
  open: boolean;
  onClose: () => void;
  customer?: ICustomer;
}

export const CustomerForm = ({ open, onClose, customer }: CustomerFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: customer || { type: CustomerType.RETAIL, isActive: true },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => customer ? customersApi.update(customer.id, data) : customersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      enqueueSnackbar(customer ? 'Customer updated' : 'Customer created', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Operation failed', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>{customer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}><TextField {...register('code')} label="Code" fullWidth error={!!errors.code} helperText={errors.code?.message} /></Grid>
            <Grid item xs={4}><TextField {...register('name')} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} /></Grid>
            <Grid item xs={4}>
              <TextField {...register('type')} label="Type" fullWidth select defaultValue={customer?.type || CustomerType.RETAIL}>
                {Object.values(CustomerType).map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}><TextField {...register('contactPerson')} label="Contact Person" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('taxId')} label="Tax ID" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('email')} label="Email" fullWidth error={!!errors.email} helperText={errors.email?.message} /></Grid>
            <Grid item xs={6}><TextField {...register('phone')} label="Phone" fullWidth /></Grid>
            <Grid item xs={12}><TextField {...register('address')} label="Address" fullWidth multiline rows={2} /></Grid>
            <Grid item xs={6}><TextField {...register('city')} label="City" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('state')} label="State/Province" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('country')} label="Country" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('postalCode')} label="Postal Code" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('creditLimit', { valueAsNumber: true })} label="Credit Limit" type="number" fullWidth /></Grid>
            <Grid item xs={6}><TextField {...register('paymentTerms')} label="Payment Terms" fullWidth /></Grid>
            <Grid item xs={12}><TextField {...register('notes')} label="Notes" fullWidth multiline rows={2} /></Grid>
            <Grid item xs={12}><FormControlLabel control={<Checkbox {...register('isActive')} defaultChecked={customer?.isActive ?? true} />} label="Active" /></Grid>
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
