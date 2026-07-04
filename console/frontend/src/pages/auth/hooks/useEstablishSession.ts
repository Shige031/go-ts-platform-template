import { useMutation } from '@apollo/client/react';
import { EstablishSessionDocument } from '@/generated/graphql';
import { useFirebaseAuth } from '@/lib/firebase/hooks/useFirebaseAuth';
import { loginPageUrl } from '@/util/urls';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { parseValidTo } from '@/util/validation';

export const useEstablishSession = () => {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const { user, loading: firebaseLoading } = useFirebaseAuth();
  const [establishSession, { loading: establishSessionLoading, error }] =
    useMutation(EstablishSessionDocument, {
      fetchPolicy: 'network-only',
    });

  const toURL = parseValidTo(sp.get('to'));

  const handleEstablishSession = async () => {
    if (!user) {
      window.location.replace(loginPageUrl());
      return;
    }

    if (error) {
      console.error(error);
      window.location.replace(loginPageUrl());
      return;
    }

    try {
      const idToken = await user.getIdToken();
      const { data } = await establishSession({ variables: { idToken } });

      if (!data?.establishSession.ok) {
        window.location.replace(loginPageUrl());
        return;
      }

      // toURLがある場合はそこに遷移、なければアイテム一覧へ
      if (toURL) {
        navigate(`${toURL.pathname}${toURL.search}${toURL.hash}`, {
          replace: true,
        });
      } else {
        navigate('/myapp/items', { replace: true });
      }
    } catch (e) {
      console.error(e);
      window.location.replace(loginPageUrl());
    }
  };

  return {
    handleEstablishSession,
    firebaseLoading,
    establishSessionLoading,
    error,
  };
};
