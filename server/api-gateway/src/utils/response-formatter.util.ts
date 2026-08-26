import { Response } from 'express';
import { ApiResponse, ApiErrorResponse } from '../types/index.js';
import { HttpStatusCode } from '../constants/index.js';

export class ResponseFormatter {
  public static success<T>(
    res: Response,
    data: T,
    message = 'Success',
    statusCode: HttpStatusCode = HttpStatusCode.OK,
  ): Response<ApiResponse<T>> {
    const responseBody: ApiResponse<T> = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(responseBody);
  }

  public static error(
    res: Response,
    message = 'An error occurred',
    code = 'INTERNAL_SERVER_ERROR',
    statusCode: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR,
    details?: unknown,
  ): Response<ApiErrorResponse> {
    const responseBody: ApiErrorResponse = {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(responseBody);
  }
}
