import { AppError } from './exception';

export class NotFoundException extends AppError {
  constructor(
    message: string,
    description?: unknown,
    shouldReport: boolean = false,
  ) {
    super(message, {
      type: 'NOT_FOUND',
      statusCode: 404,
      description,
      shouldReport,
    });
    this.name = 'NotFoundException';
  }
}
