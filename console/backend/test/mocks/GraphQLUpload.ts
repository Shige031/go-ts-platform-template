import { GraphQLScalarType, Kind } from 'graphql';

const GraphQLUpload = new GraphQLScalarType({
  name: 'Upload',
  description:
    'Stub Upload scalar for Jest E2E (graphql-upload@17 is ESM-only)',
  parseValue: (value: any) => {
    if (
      value &&
      typeof value === 'object' &&
      value.promise instanceof Promise
    ) {
      return value.promise;
    }
    return value;
  },
  serialize: (value) => value,
  parseLiteral: (ast) => (ast.kind === Kind.STRING ? ast.value : null),
});

export default GraphQLUpload;
