export interface ErrorDetail {
    path: string;
    message: string;
}

export interface SuccessResponse<T = unknown> {
    success: true;
    message?: string;
    data: T;
}

export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: ErrorDetail[];
    };
}

export type ApiResponse<T = unknown> = SuccessResponse<T> | ErrorResponse;
