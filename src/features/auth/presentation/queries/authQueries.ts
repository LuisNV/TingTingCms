import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Credentials } from '../../domain/entities/User';
import { useAuthModule } from '../../di/AuthModuleContext';

export const authKeys = { session: ['auth', 'session'] as const };

export function useSessionQuery() {
  const { getCurrentSession } = useAuthModule();
  return useQuery({
    queryKey: authKeys.session,
    queryFn: () => getCurrentSession.execute(),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export const useCurrentUser = () => useSessionQuery().data?.user ?? null;

export function useLoginMutation() {
  const { login } = useAuthModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Credentials) => login.execute(c),
    onSuccess: (res) => {
      if (res.ok) qc.setQueryData(authKeys.session, res.session);
    },
  });
}

export function useLogoutMutation() {
  const { logout } = useAuthModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => logout.execute(),
    onSettled: () => {
      // Bỏ toàn bộ dữ liệu của phiên cũ.
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
      qc.setQueryData(authKeys.session, null);
    },
  });
}
