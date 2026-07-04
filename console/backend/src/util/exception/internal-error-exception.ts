import { AppError } from './exception';

export class InternalErrorException extends AppError {
  constructor(
    message: string,
    description?: unknown,
    shouldReport: boolean = true,
  ) {
    super(message, {
      type: 'INTERNAL_ERROR',
      statusCode: 500,
      description,
      shouldReport,
    });
    this.name = 'InternalErrorException';
  }
}
