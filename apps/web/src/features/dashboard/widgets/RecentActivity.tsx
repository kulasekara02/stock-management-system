import { Card, CardContent, Typography, Box, List, ListItem, ListItemAvatar, ListItemText, Avatar, Skeleton, Chip } from '@mui/material';
import {
  Inventory,
  LocalShipping,
  ShoppingCart,
  SwapHoriz,
  Edit,
  Add
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard.api';

// Simple time ago formatter
const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
};

interface Activity {
  id: number;
  type: 'purchase_order' | 'sales_order' | 'transfer' | 'adjustment' | 'item_created' | 'stock_in' | 'stock_out';
  title: string;
  description: string;
  user: string;
  timestamp: string;
}

const getActivityIcon = (type: Activity['type']) => {
  const iconMap = {
    purchase_order: <ShoppingCart />,
    sales_order: <LocalShipping />,
    transfer: <SwapHoriz />,
    adjustment: <Edit />,
    item_created: <Add />,
    stock_in: <Inventory />,
    stock_out: <Inventory />,
  };
  return iconMap[type] || <Inventory />;
};

const getActivityColor = (type: Activity['type']) => {
  const colorMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'secondary'> = {
    purchase_order: 'primary',
    sales_order: 'success',
    transfer: 'info',
    adjustment: 'warning',
    item_created: 'secondary',
    stock_in: 'success',
    stock_out: 'warning',
  };
  return colorMap[type] || 'primary';
};

export const RecentActivity = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'recent-activity'],
    queryFn: () => dashboardApi.getRecentActivities(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (isLoading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Recent Activity</Typography>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" />
              </Box>
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  }

  const activities = (data || []) as Activity[];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>Recent Activity</Typography>
        {activities.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">No recent activity</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {activities.slice(0, 5).map((activity) => (
              <ListItem key={activity.id} disablePadding sx={{ py: 1 }}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: `${getActivityColor(activity.type)}.light` }}>
                    {getActivityIcon(activity.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" fontWeight={500}>
                        {activity.title}
                      </Typography>
                      <Chip
                        label={activity.type.replace('_', ' ')}
                        size="small"
                        color={getActivityColor(activity.type)}
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">
                        by {activity.user}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTimeAgo(activity.timestamp)}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
};
