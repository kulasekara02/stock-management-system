import { useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, TextField, Button, Switch, FormControlLabel, MenuItem, Alert } from '@mui/material';
import { Settings, Save } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { settingsApi } from '@/api/settings.api';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const SystemSettings = () => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['system-settings'],
    queryFn: settingsApi.getAll,
  });

  const [formData, setFormData] = useState<Record<string, any>>({});

  const mutation = useMutation({
    mutationFn: settingsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-settings'] });
      enqueueSnackbar('Settings saved successfully', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Failed to save settings', { variant: 'error' }),
  });

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    mutation.mutate(formData);
  };

  if (isLoading) return <LoadingSpinner />;

  const getValue = (key: string, defaultValue: any = '') => {
    return formData[key] !== undefined ? formData[key] : settings?.[key] ?? defaultValue;
  };

  return (
    <Box>
      <PageHeader
        title="System Settings"
        subtitle="Configure system-wide settings"
        icon={<Settings />}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Company Information</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Company Name"
                    value={getValue('companyName')}
                    onChange={(e) => handleChange('companyName', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Address"
                    value={getValue('companyAddress')}
                    onChange={(e) => handleChange('companyAddress', e.target.value)}
                    fullWidth
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Phone"
                    value={getValue('companyPhone')}
                    onChange={(e) => handleChange('companyPhone', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Email"
                    value={getValue('companyEmail')}
                    onChange={(e) => handleChange('companyEmail', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Tax ID"
                    value={getValue('taxId')}
                    onChange={(e) => handleChange('taxId', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Currency"
                    value={getValue('currency', 'USD')}
                    onChange={(e) => handleChange('currency', e.target.value)}
                    fullWidth
                    select
                  >
                    <MenuItem value="USD">USD - US Dollar</MenuItem>
                    <MenuItem value="EUR">EUR - Euro</MenuItem>
                    <MenuItem value="GBP">GBP - British Pound</MenuItem>
                    <MenuItem value="JPY">JPY - Japanese Yen</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Inventory Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Stock Valuation Method"
                    value={getValue('valuationMethod', 'FIFO')}
                    onChange={(e) => handleChange('valuationMethod', e.target.value)}
                    fullWidth
                    select
                  >
                    <MenuItem value="FIFO">FIFO (First In, First Out)</MenuItem>
                    <MenuItem value="FEFO">FEFO (First Expiry, First Out)</MenuItem>
                    <MenuItem value="WEIGHTED_AVERAGE">Weighted Average</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Low Stock Alert Days"
                    value={getValue('lowStockAlertDays', 7)}
                    onChange={(e) => handleChange('lowStockAlertDays', parseInt(e.target.value))}
                    type="number"
                    fullWidth
                    helperText="Days of stock remaining to trigger alert"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Expiry Alert Days"
                    value={getValue('expiryAlertDays', 30)}
                    onChange={(e) => handleChange('expiryAlertDays', parseInt(e.target.value))}
                    type="number"
                    fullWidth
                    helperText="Days before expiry to trigger alert"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('allowNegativeStock', false)}
                        onChange={(e) => handleChange('allowNegativeStock', e.target.checked)}
                      />
                    }
                    label="Allow Negative Stock"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('requireBatchForTracked', true)}
                        onChange={(e) => handleChange('requireBatchForTracked', e.target.checked)}
                      />
                    }
                    label="Require Batch Number for Tracked Items"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Order Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    label="PO Number Prefix"
                    value={getValue('poPrefix', 'PO-')}
                    onChange={(e) => handleChange('poPrefix', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="SO Number Prefix"
                    value={getValue('soPrefix', 'SO-')}
                    onChange={(e) => handleChange('soPrefix', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Transfer Number Prefix"
                    value={getValue('transferPrefix', 'TR-')}
                    onChange={(e) => handleChange('transferPrefix', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Adjustment Number Prefix"
                    value={getValue('adjustmentPrefix', 'ADJ-')}
                    onChange={(e) => handleChange('adjustmentPrefix', e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('requirePOApproval', true)}
                        onChange={(e) => handleChange('requirePOApproval', e.target.checked)}
                      />
                    }
                    label="Require Approval for Purchase Orders"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('requireSOApproval', true)}
                        onChange={(e) => handleChange('requireSOApproval', e.target.checked)}
                      />
                    }
                    label="Require Approval for Sales Orders"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Notification Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('emailNotifications', true)}
                        onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                      />
                    }
                    label="Enable Email Notifications"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('lowStockNotify', true)}
                        onChange={(e) => handleChange('lowStockNotify', e.target.checked)}
                      />
                    }
                    label="Low Stock Alerts"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('expiryNotify', true)}
                        onChange={(e) => handleChange('expiryNotify', e.target.checked)}
                      />
                    }
                    label="Expiry Alerts"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={getValue('orderNotify', true)}
                        onChange={(e) => handleChange('orderNotify', e.target.checked)}
                      />
                    }
                    label="Order Status Notifications"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Alert severity="info" sx={{ mb: 2 }}>
            Changes will take effect immediately after saving. Some settings may require users to log out and log back in.
          </Alert>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSave}
            disabled={mutation.isPending || Object.keys(formData).length === 0}
            size="large"
          >
            {mutation.isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};
