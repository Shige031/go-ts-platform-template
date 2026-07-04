import dayjs, { type Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

export const defaultTz = 'Asia/Tokyo';

/**
 * タイムゾーンが異なる可能性のあるサーバー・クライアントでのレンダリングで差分を発生させないようにするために、
 * 常に特定のタイムゾーンと固定のフォーマットで文字列に変換する関数
 */
export const toStaticDateString = (
  date: Date,
  format: string = 'YYYY/MM/DD HH:mm',
  opts?: {
    timezone?: string;
  },
) => {
  return dayjs(date)
    .tz(opts?.timezone ?? defaultTz)
    .format(format);
};

export const parseDateAsJst = (dateString: string): Dayjs =>
  dayjs.tz(dateString, defaultTz);
export const formatDateAsJst = (date: Dayjs | Date, format: string): string =>
  dayjs(date).tz(defaultTz).format(format);

/**
 * input[type="datetime-local"] の value 用フォーマット (YYYY-MM-DDTHH:mm)
 */
export const toDatetimeLocalFormat = (date: Date | string): string =>
  dayjs(date).tz(defaultTz).format('YYYY-MM-DDTHH:mm');

/**
 * input[type="datetime-local"] の値（YYYY-MM-DDTHH:mm、TZ なし）を、
 * {@link toDatetimeLocalFormat} と同じく Asia/Tokyo の壁時刻として解釈し UTC の ISO 8601 文字列に変換する。
 */
export const datetimeLocalJstToISOString = (datetimeLocal: string): string =>
  dayjs.tz(datetimeLocal, 'YYYY-MM-DDTHH:mm', defaultTz).toISOString();
