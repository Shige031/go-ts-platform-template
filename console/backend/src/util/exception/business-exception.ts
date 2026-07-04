import { AppError } from './exception';

export class BusinessException extends AppError {
  constructor(
    statusCode: number,
    message: string,
    description?: string,
    shouldReport: boolean = true,
  ) {
    super(message, {
      type: 'BUSINESS_ERROR',
      statusCode,
      description,
      shouldReport,
    });
    this.name = 'BusinessException';
  }
}
