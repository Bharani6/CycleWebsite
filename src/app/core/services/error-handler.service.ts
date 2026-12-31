import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AppError } from '../models/app-error.model';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlerService {
  private readonly notification = inject(NotificationService);

  handleHttpError(error: HttpErrorResponse, notify = true): AppError {
    const appError = this.mapHttpError(error);

    // Log diagnostic metadata without exposing sensitive server payloads to the user.
    console.error('[HTTP Error]', {
      status: appError.status,
      code: appError.code,
      url: error.url,
      timestamp: appError.timestamp,
    });

    if (notify) {
      this.notification.error(appError.userMessage);
    }

    return appError;
  }

  private mapHttpError(error: HttpErrorResponse): AppError {
    const timestamp = new Date().toISOString();

    if (error.status === 0) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        userMessage: 'Unable to reach the server. Please check your connection and try again.',
        timestamp,
      };
    }

    switch (error.status) {
      case 400:
        return {
          status: 400,
          code: 'BAD_REQUEST',
          userMessage: 'Please review the submitted details and try again.',
          timestamp,
        };
      case 401:
        return {
          status: 401,
          code: 'UNAUTHORIZED',
          userMessage: 'Your session has expired. Please sign in again.',
          timestamp,
        };
      case 403:
        return {
          status: 403,
          code: 'FORBIDDEN',
          userMessage: 'You do not have permission to perform this action.',
          timestamp,
        };
      case 404:
        return {
          status: 404,
          code: 'NOT_FOUND',
          userMessage: 'The requested record could not be found.',
          timestamp,
        };
      case 409:
        return {
          status: 409,
          code: 'CONFLICT',
          userMessage: 'A record with these details already exists.',
          timestamp,
        };
      case 429:
        return {
          status: 429,
          code: 'RATE_LIMITED',
          userMessage: 'Too many requests. Please wait a moment and retry.',
          timestamp,
        };
      default:
        return {
          status: error.status,
          code: 'SERVER_ERROR',
          userMessage: 'Something went wrong while processing your request. Please try again.',
          timestamp,
        };
    }
  }
}
