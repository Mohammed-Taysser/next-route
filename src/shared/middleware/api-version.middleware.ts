import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { env } from '../../apps/env';
import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';

function normalizeHeaderVersion(headerValue: string | undefined): string | undefined {
  if (!headerValue) {
    return undefined;
  }

  const normalized = headerValue.trim();
  return normalized || undefined;
}

function extractPathVersion(pathname: string): string | undefined {
  if (!pathname.startsWith(`${env.api.prefix}/`)) {
    return undefined;
  }

  const remainder = pathname.slice(env.api.prefix.length + 1);
  const [version] = remainder.split('/');
  return version || undefined;
}

export function apiVersionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const inApiScope = req.path === env.api.prefix || req.path.startsWith(`${env.api.prefix}/`);

  if (!inApiScope) {
    next();
    return;
  }

  const headerVersion = normalizeHeaderVersion(req.header(env.api.versionHeaderName));
  const pathVersion = extractPathVersion(req.path);

  if (headerVersion && !/^v\d+$/.test(headerVersion)) {
    throw new ApiError(
      errorCodes.apiVersion.headerInvalid,
      `Invalid ${env.api.versionHeaderName} format`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (headerVersion && !env.api.supportedVersions.includes(headerVersion)) {
    throw new ApiError(
      errorCodes.apiVersion.unsupported,
      `Unsupported API version '${headerVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (pathVersion && !env.api.supportedVersions.includes(pathVersion)) {
    throw new ApiError(
      errorCodes.apiVersion.unsupported,
      `Unsupported API version '${pathVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (headerVersion && pathVersion && headerVersion !== pathVersion) {
    throw new ApiError(
      errorCodes.apiVersion.mismatch,
      `Header version '${headerVersion}' does not match path version '${pathVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (env.api.versionStrict && !headerVersion) {
    throw new ApiError(
      errorCodes.apiVersion.required,
      `${env.api.versionHeaderName} header is required`,
      StatusCodes.BAD_REQUEST
    );
  }

  const resolvedVersion = headerVersion ?? pathVersion ?? env.api.version;

  req.apiVersion = resolvedVersion;
  res.setHeader('X-API-Version', resolvedVersion);

  if (env.build.backendBuildSha) {
    res.setHeader('X-Backend-Build-Sha', env.build.backendBuildSha);
  }

  next();
}
