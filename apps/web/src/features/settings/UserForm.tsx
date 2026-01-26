import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, FormControlLabel, Checkbox, Typography, Divider } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { usersApi } from '@/api/users.api';
import { warehousesApi } from '@/api/warehouses.api';
import { IUser } from '@stock-management/shared';

const schema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
  roleId: z.string().min(1, 'Role is required'),
  warehouseId: z.string().optional(),
  isActive: z.boolean(),
}).refine((_data) => {
  // Password required only for new users
  return true;
});

type FormData = z.infer<typeof schema>;

interface UserFormProps {
  open: boolean;
  onClose: () => void;
  user?: IUser;
}

export const UserForm = ({ open, onClose, user }: UserFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: usersApi.getRoles });
  const { data: warehouses } = useQuery({ queryKey: ['warehouses-list'], queryFn: () => warehousesApi.getAll({ limit: 100 }) });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: user ? {
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      warehouseId: user.warehouseIds?.[0] || '',
      isActive: user.isActive,
      password: '',
    } : {
      isActive: true,
      password: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data };
      if (!payload.password) {
        delete payload.password;
      }
      return user ? usersApi.update(user.id, payload) : usersApi.create(payload as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar(user ? 'User updated' : 'User created', { variant: 'success' });
      reset();
      onClose();
    },
    onError: (error: any) => enqueueSnackbar(error?.response?.data?.message || 'Operation failed', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>{user ? 'Edit User' : 'Add User'}</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>Account Information</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}><TextField {...register('username')} label="Username" fullWidth error={!!errors.username} helperText={errors.username?.message} disabled={!!user} /></Grid>
            <Grid item xs={6}><TextField {...register('email')} label="Email" fullWidth error={!!errors.email} helperText={errors.email?.message} /></Grid>
            <Grid item xs={6}><TextField {...register('firstName')} label="First Name" fullWidth error={!!errors.firstName} helperText={errors.firstName?.message} /></Grid>
            <Grid item xs={6}><TextField {...register('lastName')} label="Last Name" fullWidth error={!!errors.lastName} helperText={errors.lastName?.message} /></Grid>
                        <Grid item xs={6}>
              <TextField
                {...register('password')}
                label={user ? 'New Password (leave blank to keep current)' : 'Password'}
                type="password"
                fullWidth
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>Role & Access</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField {...register('roleId')} label="Role" fullWidth select error={!!errors.roleId} helperText={errors.roleId?.message}>
                {roles?.map((role) => <MenuItem key={role.id} value={role.id}>{role.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField {...register('warehouseId')} label="Assigned Warehouse" fullWidth select helperText="Leave empty for access to all warehouses">
                <MenuItem value="">All Warehouses</MenuItem>
                {warehouses?.items?.map((w) => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}><FormControlLabel control={<Checkbox {...register('isActive')} defaultChecked={user?.isActive ?? true} />} label="Active" /></Grid>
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
