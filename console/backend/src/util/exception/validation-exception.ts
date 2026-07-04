import { AppError } from './exception';
import type { ValidationError } from 'class-validator';

export type ValidateDescription = { key: string; messages: string[] };

export class ValidationException extends AppError {
  constructor(
    message: string,
    description: ValidateDescription[],
    shouldReport: boolean = false,
  ) {
    super(message, {
      type: 'VALIDATION_ERROR',
      statusCode: 400,
      description,
      shouldReport,
    });
    this.name = 'ValidationException';
  }
}

export const flattenValidationErrors = (
  errors: ValidationError[],
  parentPath = '',
): ValidateDescription[] => {
  const out: ValidateDescription[] = [];

  for (const e of errors) {
    const key = parentPath ? `${parentPath}.${e.property}` : e.property;
    const messages = e.constraints ? Object.values(e.constraints) : [];
    if (messages.length > 0) out.push({ key, messages });

    if (e.children && e.children.length > 0) {
      out.push(...flattenValidationErrors(e.children, key));
    }
  }

  return out;
};
