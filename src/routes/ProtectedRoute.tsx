import { Navigate, Outlet } from 'react-router-dom';
import Loading from '@/components/Loading';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';

/** Guards all routes under /app — redirects to /login if no session */
export function ProtectedRoute() {
  
  const sessionData = useSelector((state: RootState)=> state.userDetail);

  if (sessionData.isLoading) return <Loading />;

  return sessionData.session ? <Outlet /> : <Navigate to="/login" replace />;
}
