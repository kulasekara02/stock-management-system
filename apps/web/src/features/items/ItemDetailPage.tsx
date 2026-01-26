import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Box, Card, CardContent, Grid, Typography, Chip, Divider } from '@mui/material';
import { itemsApi } from '@/api/items.api';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const ItemDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: item, isLoading } = useQuery({
    queryKey: ['items', id],
    queryFn: () => itemsApi.getById(id!),
    enabled: !!id,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!item) return <Typography>Item not found</Typography>;

  return (
    <Box>
      <PageHeader
        title={item.name}
        subtitle={`SKU: ${item.sku}`}
        breadcrumbs={[{ label: 'Items', href: '/items' }, { label: item.name }]}
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Item Information</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">SKU</Typography><Typography>{item.sku}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Barcode</Typography><Typography>{item.barcode || '-'}</Typography></Grid>
                <Grid item xs={12}><Typography variant="body2" color="text.secondary">Description</Typography><Typography>{item.description || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Category</Typography><Typography>{item.category?.name || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Unit of Measure</Typography><Typography>{item.unitOfMeasure}</Typography></Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>Pricing</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Unit Price</Typography><Typography>${Number(item.unitPrice).toFixed(2)}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Cost Price</Typography><Typography>${Number(item.costPrice).toFixed(2)}</Typography></Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>Stock Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Min Stock Level</Typography><Typography>{item.minStockLevel || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Max Stock Level</Typography><Typography>{item.maxStockLevel || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Reorder Point</Typography><Typography>{item.reorderPoint || '-'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Reorder Quantity</Typography><Typography>{item.reorderQuantity || '-'}</Typography></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Status</Typography>
              <Chip label={item.isActive ? 'Active' : 'Inactive'} color={item.isActive ? 'success' : 'default'} />
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">Batch Tracked</Typography>
                <Typography>{item.isBatchTracked ? 'Yes' : 'No'}</Typography>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">Has Expiry Date</Typography>
                <Typography>{item.hasExpiryDate ? 'Yes' : 'No'}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
