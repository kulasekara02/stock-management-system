import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Box, Grid } from '@mui/material';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { salesOrdersApi } from '@/api/sales-orders.api';
import { ISalesOrder } from '@stock-management/shared';

const lineItemSchema = z.object({
  itemId: z.string(),
  deliveredQuantity: z.number().min(0),
});

const schema = z.object({
  deliveryDate: z.string().min(1, 'Delivery date is required'),
  deliveryNote: z.string().optional(),
  trackingNumber: z.string().optional(),
  carrier: z.string().optional(),
  items: z.array(lineItemSchema),
});

type FormData = z.infer<typeof schema>;

interface DeliveryFormProps {
  open: boolean;
  onClose: () => void;
  order: ISalesOrder;
}

export const DeliveryForm = ({ open, onClose, order }: DeliveryFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const defaultItems = order.items?.map((item) => ({
    itemId: item.itemId,
    deliveredQuantity: (item.quantity || 0) - (item.deliveredQuantity || 0),
  })) || [];

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      deliveryDate: new Date().toISOString().split('T')[0],
      items: defaultItems,
    },
  });

  const { fields } = useFieldArray({ control, name: 'items' });

  const mutation = useMutation({
    mutationFn: (data: FormData) => salesOrdersApi.createDelivery(order.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders', order.id] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      enqueueSnackbar('Delivery created successfully', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to create delivery', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Create Delivery - {order.orderNumber}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3, mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Creating delivery for {order.customer?.name} from {order.warehouse?.name}
            </Typography>
          </Box>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={3}>
              <TextField
                {...register('deliveryDate')}
                label="Delivery Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.deliveryDate}
                helperText={errors.deliveryDate?.message}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                {...register('carrier')}
                label="Carrier"
                fullWidth
                placeholder="UPS, FedEx, etc."
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                {...register('trackingNumber')}
                label="Tracking Number"
                fullWidth
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                {...register('deliveryNote')}
                label="Delivery Note"
                fullWidth
              />
            </Grid>
          </Grid>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Item</TableCell>
                  <TableCell align="right">Ordered</TableCell>
                  <TableCell align="right">Reserved</TableCell>
                  <TableCell align="right">Previously Delivered</TableCell>
                  <TableCell align="right">Delivering Now</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => {
                  const orderItem = order.items?.[index];
                  const remaining = (orderItem?.quantity || 0) - (orderItem?.deliveredQuantity || 0);

                  return (
                    <TableRow key={field.id}>
                      <TableCell>{orderItem?.item?.sku}</TableCell>
                      <TableCell>{orderItem?.item?.name}</TableCell>
                      <TableCell align="right">{orderItem?.quantity}</TableCell>
                      <TableCell align="right">{orderItem?.reservedQuantity || 0}</TableCell>
                      <TableCell align="right">{orderItem?.deliveredQuantity || 0}</TableCell>
                      <TableCell>
                        <TextField
                          {...register(`items.${index}.deliveredQuantity`, { valueAsNumber: true })}
                          type="number"
                          size="small"
                          inputProps={{ min: 0, max: remaining }}
                          sx={{ width: 100 }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Processing...' : 'Create Delivery'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
