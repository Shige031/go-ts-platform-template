import { useQuery } from '@apollo/client/react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingOverlay } from '@/components/molecules/LoadingOverlay';
import { isUnauthenticated } from '@/auth/helper/authHelper';
import { IsLoggedInDocument } from '@/generated/graphql';

export function RequireAuth() {
  const location = useLocation();

  const { loading, error } = useQuery(IsLoggedInDocument, {
    fetchPolicy: 'network-only',
  });

  if (loading) return <LoadingOverlay />;

  if (error && isUnauthenticated(error)) {
    const to = new URL(
      `${location.pathname}${location.search}`,
      window.location.origin,
    ).toString();

    return <Navigate to={`/myapp/auth?to=${encodeURIComponent(to)}`} replace />;
  }

  if (error) throw error;

  return <Outlet />;
}
