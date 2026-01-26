import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, Collapse, Tooltip } from '@mui/material';
import { Dashboard, Inventory, Warehouse, LocalShipping, People, ShoppingCart, Receipt, Assessment, SwapHoriz, BarChart, Settings, ExpandLess, ExpandMore } from '@mui/icons-material';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const iconMap: Record<string, React.ReactNode> = {
  Dashboard: <Dashboard />,
  Inventory: <Inventory />,
  Warehouse: <Warehouse />,
  LocalShipping: <LocalShipping />,
  People: <People />,
  ShoppingCart: <ShoppingCart />,
  Receipt: <Receipt />,
  Assessment: <Assessment />,
  SwapHoriz: <SwapHoriz />,
  BarChart: <BarChart />,
  Settings: <Settings />,
};

const menuItems = [
  { path: '/', label: 'Dashboard', icon: 'Dashboard' },
  { path: '/items', label: 'Items', icon: 'Inventory' },
  { path: '/warehouses', label: 'Warehouses', icon: 'Warehouse' },
  { path: '/suppliers', label: 'Suppliers', icon: 'LocalShipping' },
  { path: '/customers', label: 'Customers', icon: 'People' },
  { path: '/purchase-orders', label: 'Purchase Orders', icon: 'ShoppingCart' },
  { path: '/sales-orders', label: 'Sales Orders', icon: 'Receipt' },
  { path: '/inventory', label: 'Inventory', icon: 'Assessment' },
  { path: '/transfers', label: 'Transfers', icon: 'SwapHoriz' },
  { path: '/reports', label: 'Reports', icon: 'BarChart' },
  {
    path: '/settings',
    label: 'Settings',
    icon: 'Settings',
    children: [
      { path: '/settings/users', label: 'Users' },
      { path: '/settings/system', label: 'System' },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  collapsed: boolean;
  drawerWidth: number;
  onClose: () => void;
  isMobile: boolean;
}

export const Sidebar = ({ open, collapsed, drawerWidth, onClose, isMobile }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const handleClick = (item: typeof menuItems[0]) => {
    if (item.children) {
      setOpenSubmenu(openSubmenu === item.path ? null : item.path);
    } else {
      navigate(item.path);
      if (isMobile) onClose();
    }
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const content = (
    <Box sx={{ pt: 8, height: '100%', backgroundColor: '#1e293b' }}>
      <List>
        {menuItems.map((item) => (
          <Box key={item.path}>
            <Tooltip title={collapsed ? item.label : ''} placement="right">
              <ListItemButton
                onClick={() => handleClick(item)}
                selected={isActive(item.path)}
                sx={{
                  color: 'white',
                  '&.Mui-selected': { backgroundColor: 'rgba(255,255,255,0.1)' },
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)' },
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  px: collapsed ? 1 : 2,
                }}
              >
                <ListItemIcon sx={{ color: 'white', minWidth: collapsed ? 0 : 40 }}>
                  {iconMap[item.icon]}
                </ListItemIcon>
                {!collapsed && <ListItemText primary={item.label} />}
                {!collapsed && item.children && (openSubmenu === item.path ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>
            </Tooltip>
            {item.children && !collapsed && (
              <Collapse in={openSubmenu === item.path} timeout="auto">
                <List component="div" disablePadding>
                  {item.children.map((child) => (
                    <ListItemButton
                      key={child.path}
                      onClick={() => { navigate(child.path); if (isMobile) onClose(); }}
                      selected={isActive(child.path)}
                      sx={{ pl: 6, color: 'white', '&.Mui-selected': { backgroundColor: 'rgba(255,255,255,0.1)' } }}
                    >
                      <ListItemText primary={child.label} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            )}
          </Box>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? open : true}
      onClose={onClose}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          border: 'none',
          transition: 'width 225ms cubic-bezier(0.4, 0, 0.6, 1)',
        },
      }}
    >
      {content}
    </Drawer>
  );
};
