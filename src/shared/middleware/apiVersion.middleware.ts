import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { env } from "../../apps/config/env";
import { ApiError } from "../http/apiError.error";
import { errorCodes } from "../http/errorCodes.constant";

function normalizeHeaderVersion(headerValue: string | undefined): string | undefined {
  if (!headerValue) {
    return undefined;
  }

  const normalized = headerValue.trim();
  return normalized || undefined;
}

function extractPathVersion(pathname: string): string | undefined {
  if (!pathname.startsWith(`${env.apiPrefix}/`)) {
    return undefined;
  }

  const remainder = pathname.slice(env.apiPrefix.length + 1);
  const [version] = remainder.split("/");
  return version || undefined;
}

export function apiVersionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const inApiScope = req.path === env.apiPrefix || req.path.startsWith(`${env.apiPrefix}/`);

  if (!inApiScope) {
    next();
    return;
  }

  const headerVersion = normalizeHeaderVersion(req.header(env.apiVersionHeaderName));
  const pathVersion = extractPathVersion(req.path);

  if (headerVersion && !/^v\d+$/.test(headerVersion)) {
    throw new ApiError(
      errorCodes.apiVersionHeaderInvalid,
      `Invalid ${env.apiVersionHeaderName} format`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (headerVersion && !env.supportedApiVersions.includes(headerVersion)) {
    throw new ApiError(
      errorCodes.apiVersionUnsupported,
      `Unsupported API version '${headerVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (pathVersion && !env.supportedApiVersions.includes(pathVersion)) {
    throw new ApiError(
      errorCodes.apiVersionUnsupported,
      `Unsupported API version '${pathVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (headerVersion && pathVersion && headerVersion !== pathVersion) {
    throw new ApiError(
      errorCodes.apiVersionMismatch,
      `Header version '${headerVersion}' does not match path version '${pathVersion}'`,
      StatusCodes.BAD_REQUEST
    );
  }

  if (env.apiVersionStrict && !headerVersion) {
    throw new ApiError(
      errorCodes.apiVersionRequired,
      `${env.apiVersionHeaderName} header is required`,
      StatusCodes.BAD_REQUEST
    );
  }

  const resolvedVersion = headerVersion ?? pathVersion ?? env.apiVersion;

  req.apiVersion = resolvedVersion;
  res.setHeader("X-API-Version", resolvedVersion);

  if (env.backendBuildSha) {
    res.setHeader("X-Backend-Build-Sha", env.backendBuildSha);
  }

  next();
}
