import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/auth.api';
import { ILoginDto } from '@stock-management/shared';

export const useAuth = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user, isAuthenticated, login, logout: storeLogout, hasPermission } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: ILoginDto) => authApi.login(data),
    onSuccess: (response) => {
      login(response.user, response.accessToken);
      enqueueSnackbar('Login successful', { variant: 'success' });
      navigate('/');
    },
    onError: () => {
      enqueueSnackbar('Invalid username or password', { variant: 'error' });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      storeLogout();
      navigate('/login');
    },
    onSettled: () => {
      storeLogout();
      navigate('/login');
    },
  });

  return {
    user,
    isAuthenticated,
    hasPermission,
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
