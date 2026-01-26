import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Card, CardContent, Grid, Typography, Chip, Divider, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { useSnackbar } from 'notistack';
import { salesOrdersApi } from '@/api/sales-orders.api';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DeliveryForm } from './DeliveryForm';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'info',
  PROCESSING: 'primary',
  PARTIALLY_DELIVERED: 'secondary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

export const SODetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [deliveryOpen, setDeliveryOpen] = useState(false);

  const { data: order, isLoading } = useQuery({
    queryKey: ['sales-orders', id],
    queryFn: () => salesOrdersApi.getById(id!),
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: () => salesOrdersApi.approve(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders', id] });
      enqueueSnackbar('Sales order approved', { variant: 'success' });
      setConfirmAction(null);
    },
    onError: () => enqueueSnackbar('Failed to approve', { variant: 'error' }),
  });

  const cancelMutation = useMutation({
    mutationFn: () => salesOrdersApi.cancel(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders', id] });
      enqueueSnackbar('Sales order cancelled', { variant: 'success' });
      setConfirmAction(null);
    },
    onError: () => enqueueSnackbar('Failed to cancel', { variant: 'error' }),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!order) return <Typography>Sales order not found</Typography>;

  const canApprove = order.status === 'PENDING';
  const canDeliver = ['APPROVED', 'PROCESSING', 'PARTIALLY_DELIVERED'].includes(order.status);
  const canCancel = ['DRAFT', 'PENDING', 'APPROVED'].includes(order.status);

  return (
    <Box>
      <PageHeader
        title={`SO: ${order.orderNumber}`}
        subtitle={`Customer: ${order.customer?.name || '-'}`}
        breadcrumbs={[{ label: 'Sales Orders', href: '/sales-orders' }, { label: order.orderNumber }]}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            {canApprove && <Button variant="contained" color="success" onClick={() => setConfirmAction('approve')}>Approve</Button>}
            {canDeliver && <Button variant="contained" onClick={() => setDeliveryOpen(true)}>Create Delivery</Button>}
            {canCancel && <Button variant="outlined" color="error" onClick={() => setConfirmAction('cancel')}>Cancel</Button>}
          </Box>
        }
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Order Details</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">SO Number</Typography><Typography>{order.orderNumber}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Status</Typography><Chip label={order.status.replace(/_/g, ' ')} color={statusColors[order.status]} size="small" /></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Order Date</Typography><Typography>{order.orderDate ? new Date(order.orderDate).toLocaleDateString() : '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Delivery Date</Typography><Typography>{order.requiredDate ? new Date(order.requiredDate).toLocaleDateString() : '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Customer</Typography><Typography>{order.customer?.name || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Warehouse</Typography><Typography>{order.warehouse?.name || '-'}</Typography></Grid>
                <Grid item xs={12}><Typography variant="body2" color="text.secondary">Shipping Address</Typography><Typography>{order.shippingAddress || '-'}</Typography></Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom>Line Items</Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>SKU</TableCell>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qty Ordered</TableCell>
                      <TableCell align="right">Qty Reserved</TableCell>
                      <TableCell align="right">Qty Delivered</TableCell>
                      <TableCell align="right">Unit Price</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.item?.sku}</TableCell>
                        <TableCell>{item.item?.name}</TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{item.reservedQuantity || 0}</TableCell>
                        <TableCell align="right">{item.deliveredQuantity || 0}</TableCell>
                        <TableCell align="right">${Number(item.unitPrice).toFixed(2)}</TableCell>
                        <TableCell align="right">${Number(item.totalPrice).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Summary</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>${Number(order.subtotal || 0).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography color="text.secondary">Tax</Typography>
                <Typography>${Number(order.taxAmount || 0).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography color="text.secondary">Discount</Typography>
                <Typography>-${Number(order.discountAmount || 0).toFixed(2)}</Typography>
              </Box>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6">${Number(order.totalAmount || 0).toFixed(2)}</Typography>
              </Box>
            </CardContent>
          </Card>

          {order.notes && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Notes</Typography>
                <Typography variant="body2">{order.notes}</Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmAction === 'approve'}
        title="Approve Sales Order"
        message="Are you sure you want to approve this sales order? Stock will be reserved for this order."
        onConfirm={() => approveMutation.mutate()}
        onCancel={() => setConfirmAction(null)}
        loading={approveMutation.isPending}
      />

      <ConfirmDialog
        open={confirmAction === 'cancel'}
        title="Cancel Sales Order"
        message="Are you sure you want to cancel this sales order? Reserved stock will be released."
        onConfirm={() => cancelMutation.mutate()}
        onCancel={() => setConfirmAction(null)}
        loading={cancelMutation.isPending}
        confirmColor="error"
      />

      <DeliveryForm
        open={deliveryOpen}
        onClose={() => setDeliveryOpen(false)}
        order={order}
      />
    </Box>
  );
};
