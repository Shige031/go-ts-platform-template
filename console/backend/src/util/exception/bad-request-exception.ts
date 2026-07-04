import { AppError } from './exception';

export class BadRequestException extends AppError {
  constructor(
    message: string,
    description?: unknown,
    shouldReport: boolean = false,
  ) {
    super(message, {
      type: 'VALIDATION_ERROR',
      statusCode: 400,
      description,
      shouldReport,
    });
    this.name = 'BadRequestException';
  }
}
