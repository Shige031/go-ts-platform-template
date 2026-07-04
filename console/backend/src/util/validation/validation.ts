import {
  ArrayMaxSize,
  Contains,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidationOptions,
} from 'class-validator';

// 参考記事：https://zenn.dev/karino_m/articles/nestjs-class-base-validation-in-japanese
export type CValidateOption = {
  propertyName: string;
  errorMessage?: string;
  validationOptions?: ValidationOptions;
};

const buildValidationOptions = (
  option: CValidateOption,
  defaultMessage: string,
): ValidationOptions => {
  let validationOptions: ValidationOptions = {};
  let prefixMessage = '';

  if (option.validationOptions) validationOptions = option.validationOptions;
  if (validationOptions.each) prefixMessage = 'それぞれの';

  validationOptions.message = option.errorMessage
    ? option.errorMessage
    : `${prefixMessage}${defaultMessage}`;

  return validationOptions;
};

export const CIsInt = (option: CValidateOption): PropertyDecorator => {
  return IsInt(
    buildValidationOptions(
      option,
      `${option.propertyName}は数値を指定してください`,
    ),
  );
};

export const CIsNotEmpty = (option: CValidateOption): PropertyDecorator => {
  return IsNotEmpty(
    buildValidationOptions(
      option,
      `${option.propertyName}は必ず指定してください`,
    ),
  );
};

export const CIsString = (option: CValidateOption): PropertyDecorator => {
  return IsString(
    buildValidationOptions(
      option,
      `${option.propertyName}は文字列を指定してください`,
    ),
  );
};

export const CIsPositive = (option: CValidateOption): PropertyDecorator => {
  return IsPositive(
    buildValidationOptions(
      option,
      `${option.propertyName}は0より大きい数字を指定してください`,
    ),
  );
};

export const CMax = (
  num: number,
  option: CValidateOption,
): PropertyDecorator => {
  return Max(
    num,
    buildValidationOptions(
      option,
      `${option.propertyName}は${num}以下の数字を指定してください`,
    ),
  );
};

export const CMin = (
  num: number,
  option: CValidateOption,
): PropertyDecorator => {
  return Min(
    num,
    buildValidationOptions(
      option,
      `${option.propertyName}は${num}以上の数字を指定してください`,
    ),
  );
};

export const CIsIn = (
  values: unknown[],
  option: CValidateOption,
): PropertyDecorator => {
  return IsIn(
    values,
    buildValidationOptions(
      option,
      `${option.propertyName}は${values.join(
        ',',
      )}のいずれかの値を指定してください`,
    ),
  );
};

export const CIsBoolean = (option: CValidateOption): PropertyDecorator => {
  return IsBoolean(
    buildValidationOptions(
      option,
      `${option.propertyName}はtrue,もしくはfalseを指定してください`,
    ),
  );
};

export const CMinLength = (
  num: number,
  option: CValidateOption,
): PropertyDecorator => {
  return MinLength(
    num,
    buildValidationOptions(
      option,
      `${option.propertyName}の文字数は${num}文字以上にしてください`,
    ),
  );
};

export const CMaxLength = (
  num: number,
  option: CValidateOption,
): PropertyDecorator => {
  return MaxLength(
    num,
    buildValidationOptions(
      option,
      `${option.propertyName}の文字数は${num}文字以下にしてください`,
    ),
  );
};

export const CArrayMaxSize = (
  num: number,
  option: CValidateOption,
): PropertyDecorator => {
  return ArrayMaxSize(
    num,
    buildValidationOptions(
      option,
      `${option.propertyName}の数は${num}以下にしてください`,
    ),
  );
};

export const CIsEmail = (option: CValidateOption): PropertyDecorator => {
  return IsEmail(
    {},
    buildValidationOptions(option, `正しいメールアドレスを入力してください`),
  );
};

export const CContains = (
  str: string,
  option: CValidateOption,
): PropertyDecorator => {
  return Contains(
    str,
    buildValidationOptions(
      option,
      `${option.propertyName}の文字列は${str}を含んでいる必要があります`,
    ),
  );
};

export const CIsNumberString = (option: CValidateOption): PropertyDecorator => {
  return IsNumberString(
    {},
    buildValidationOptions(
      option,
      `${option.propertyName}は数字で入力してください`,
    ),
  );
};

export const CMatches = (
  pattern: RegExp,
  option: CValidateOption,
): PropertyDecorator => {
  return Matches(
    pattern,
    buildValidationOptions(
      option,
      `${option.propertyName}は期待するパターンとマッチしません`,
    ),
  );
};
