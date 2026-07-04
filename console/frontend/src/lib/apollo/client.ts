import { ApolloClient, InMemoryCache } from '@apollo/client';
import UploadHttpLink from 'apollo-upload-client/UploadHttpLink.mjs';

export const apolloClient = new ApolloClient({
  link: new UploadHttpLink({
    uri: '/myapp/graphql',
    credentials: 'include',
    headers: {
      'apollo-require-preflight': 'true',
    },
  }),
  cache: new InMemoryCache(),
});
