// 값이 비어있는지 확인하는 함수
export const isEmpty = (value: unknown): boolean => {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' &&
      value !== null &&
      Object.keys(value).length === 0 &&
      value.constructor === Object) ||
    Number.isNaN(value)
  );
};

// 값이 비어있지 않은지 확인하는 함수
// 타입가드: 이 함수로 검사하면 해당 변수가 null이나 undefined가 아님을 보장
export const isNotEmpty = <T>(value: T): value is NonNullable<T> => {
  return !isEmpty(value);
};

// 문자열이 비어있지 않은지 확인하는 타입가드
export const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value !== '';
};

// 배열이 비어있지 않은지 확인하는 타입가드
export const isNonEmptyArray = <T>(value: T[] | null | undefined): value is T[] & { 0: T } => {
  return Array.isArray(value) && value.length > 0;
};

// 객체가 비어있지 않은지 확인하는 타입가드
export const isNonEmptyObject = <T extends object>(
  value: T | null | undefined
): value is T & Record<string, unknown> => {
  return value !== null && typeof value === 'object' && Object.keys(value).length > 0;
};

// state 를 useEffect 로 감지할 때 무한루프를 방지하는 함수
export const isSameState = (prev: unknown, curr: unknown): boolean => {
  return JSON.stringify(prev) === JSON.stringify(curr);
};

export const isNotEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim() !== '';
};
