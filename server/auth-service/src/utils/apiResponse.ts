import { Response } from 'express';
import { HttpStatusCode, ErrorCode } from '../constants/http.js';

export interface ISuccessResponse<T = any> {
  success: true;
  message: string;
  data?: T;
  timestamp: string;
}

export interface IErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
  };
}

export class ApiResponse {
  public static success<T>(
    res: Response,
    message: string,
    data?: T,
    statusCode: HttpStatusCode = HttpStatusCode.OK
  ): Response {
    const payload: ISuccessResponse<T> = {
      success: true,
      message,
      ...(data !== undefined && { data }),
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
  }

  public static error(
    res: Response,
    message: string,
    code: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
    statusCode: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR
  ): Response {
    const payload: IErrorResponse = {
      success: false,
      error: {
        code,
        message,
      },
    };
    return res.status(statusCode).json(payload);
  }
}
