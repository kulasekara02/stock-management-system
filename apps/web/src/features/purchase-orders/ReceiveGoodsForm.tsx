import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Box } from '@mui/material';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { purchaseOrdersApi } from '@/api/purchase-orders.api';
import { IPurchaseOrder } from '@stock-management/shared';

const lineItemSchema = z.object({
  itemId: z.string(),
  receivedQuantity: z.number().min(0),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(),
});

const schema = z.object({
  receivedDate: z.string().min(1, 'Received date is required'),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(lineItemSchema),
});

type FormData = z.infer<typeof schema>;

interface ReceiveGoodsFormProps {
  open: boolean;
  onClose: () => void;
  order: IPurchaseOrder;
}

export const ReceiveGoodsForm = ({ open, onClose, order }: ReceiveGoodsFormProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const defaultItems = order.items?.map((item) => ({
    itemId: item.itemId,
    receivedQuantity: (item.quantity || 0) - (item.receivedQuantity || 0),
    batchNumber: '',
    expiryDate: '',
  })) || [];

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      receivedDate: new Date().toISOString().split('T')[0],
      items: defaultItems,
    },
  });

  const { fields } = useFieldArray({ control, name: 'items' });

  const mutation = useMutation({
    mutationFn: (data: FormData) => purchaseOrdersApi.receiveGoods(order.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders', order.id] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      enqueueSnackbar('Goods received successfully', { variant: 'success' });
      reset();
      onClose();
    },
    onError: () => enqueueSnackbar('Failed to receive goods', { variant: 'error' }),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <DialogTitle>Receive Goods - {order.orderNumber}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3, mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Receiving goods for PO from {order.supplier?.name} to {order.warehouse?.name}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              {...register('receivedDate')}
              label="Received Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              error={!!errors.receivedDate}
              helperText={errors.receivedDate?.message}
            />
            <TextField
              {...register('referenceNumber')}
              label="Reference Number"
              placeholder="GRN-001"
            />
            <TextField
              {...register('notes')}
              label="Notes"
              sx={{ flex: 1 }}
            />
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Item</TableCell>
                  <TableCell align="right">Ordered</TableCell>
                  <TableCell align="right">Previously Received</TableCell>
                  <TableCell align="right">Receiving Now</TableCell>
                  <TableCell>Batch Number</TableCell>
                  <TableCell>Expiry Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => {
                  const orderItem = order.items?.[index];
                  const remaining = (orderItem?.quantity || 0) - (orderItem?.receivedQuantity || 0);

                  return (
                    <TableRow key={field.id}>
                      <TableCell>{orderItem?.item?.sku}</TableCell>
                      <TableCell>{orderItem?.item?.name}</TableCell>
                      <TableCell align="right">{orderItem?.quantity}</TableCell>
                      <TableCell align="right">{orderItem?.receivedQuantity || 0}</TableCell>
                      <TableCell>
                        <TextField
                          {...register(`items.${index}.receivedQuantity`, { valueAsNumber: true })}
                          type="number"
                          size="small"
                          inputProps={{ min: 0, max: remaining }}
                          sx={{ width: 100 }}
                        />
                      </TableCell>
                      <TableCell>
                        {orderItem?.item?.isBatchTracked && (
                          <TextField
                            {...register(`items.${index}.batchNumber`)}
                            size="small"
                            placeholder="Batch #"
                            sx={{ width: 120 }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        {orderItem?.item?.hasExpiryDate && (
                          <TextField
                            {...register(`items.${index}.expiryDate`)}
                            type="date"
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            sx={{ width: 140 }}
                          />
                        )}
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
            {mutation.isPending ? 'Processing...' : 'Receive Goods'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
