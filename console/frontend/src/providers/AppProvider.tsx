import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from '../lib/apollo/client';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return <ApolloProvider client={apolloClient}>{children}</ApolloProvider>;
};
