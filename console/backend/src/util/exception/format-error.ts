import { HttpException } from '@nestjs/common';
import { GraphQLError, type GraphQLFormattedError } from 'graphql';
import { AppError } from 'src/util/exception/exception';
import { mapExceptionToErrorPayload } from 'src/util/exception/error-payload';

export function formatGraphqlError(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  // GraphQL側だけ整形する（RESTには影響しない）
  // originalError が AppError / HttpException のときだけ extensions を上書き
  if (error instanceof GraphQLError) {
    const original = (error as { originalError?: unknown }).originalError;
    if (original instanceof AppError || original instanceof HttpException) {
      const payload = mapExceptionToErrorPayload(original);
      return {
        ...formattedError,
        message: payload.message,
        extensions: {
          ...(formattedError.extensions ?? {}),
          ...payload,
          // Apollo標準の code があれば優先して残す（フロント互換）
          code:
            (formattedError.extensions as { code?: string } | undefined)
              ?.code ?? payload.code,
        },
      };
    }

    // 既に GraphQLError として投げられたものはそのまま（Apollo標準のextensionsを保持）
    return formattedError;
  }

  // ここに来ることは稀だが、念のため fallback
  if (error instanceof AppError || error instanceof HttpException) {
    const payload = mapExceptionToErrorPayload(error);
    return {
      ...formattedError,
      message: payload.message,
      extensions: {
        ...(formattedError.extensions ?? {}),
        ...payload,
        // Apollo標準の code があれば優先して残す（フロント互換）
        code:
          (formattedError.extensions as { code?: string } | undefined)?.code ??
          payload.code,
      },
    };
  }

  // その他はなるべく現状維持
  return formattedError;
}
