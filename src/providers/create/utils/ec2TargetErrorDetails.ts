import { isRecord } from '@utils/helpers';

import { HTTP_FORBIDDEN, HTTP_NOT_FOUND } from './ec2Constants';

const FORBIDDEN_TEXT = 'forbidden';
const NOT_FOUND_TEXTS = ['notfound', 'not found'];

const parseHttpCode = (value: unknown): number | undefined => {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : undefined;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
};

const getResponseStatus = (error: Record<string, unknown>): unknown =>
  isRecord(error.response) ? error.response.status : undefined;

const getStatusFromValues = (error: Record<string, unknown>): number | undefined => {
  const candidates = [error.status, error.statusCode, error.code, getResponseStatus(error)];

  for (const candidate of candidates) {
    const code = parseHttpCode(candidate);
    if (code !== undefined) {
      return code;
    }
  }

  return undefined;
};

const getStatusFromText = (error: Record<string, unknown>): number | undefined => {
  const texts = [error.message, error.reason]
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.toLowerCase());

  if (texts.some((text) => text.includes(FORBIDDEN_TEXT))) {
    return HTTP_FORBIDDEN;
  }

  if (texts.some((text) => NOT_FOUND_TEXTS.some((needle) => text.includes(needle)))) {
    return HTTP_NOT_FOUND;
  }

  return undefined;
};

export const getEc2TargetErrorCode = (error: unknown): number | undefined => {
  if (!isRecord(error)) {
    return undefined;
  }

  return getStatusFromValues(error) ?? getStatusFromText(error);
};
