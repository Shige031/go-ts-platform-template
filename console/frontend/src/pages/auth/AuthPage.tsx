import { useEstablishSession } from './hooks/useEstablishSession';
import { useEffect } from 'react';
import { Spinner } from '@/components/ui/Spinner';

export const AuthPage = () => {
  const { handleEstablishSession, firebaseLoading, establishSessionLoading } =
    useEstablishSession();

  useEffect(() => {
    if (firebaseLoading || establishSessionLoading) return;
    handleEstablishSession();
  }, [handleEstablishSession, firebaseLoading, establishSessionLoading]);

  return (
    <div className="flex h-dvh w-dvw items-center justify-center">
      <Spinner size="2xl" />
    </div>
  );
};
