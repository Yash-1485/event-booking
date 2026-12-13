export interface ApiErrorDetail {
    field?: string;
    message: string;
}

export interface ApiSuccessEnvelope<T> {
    success: true;
    message?: string;
    data: T;
}

export interface ApiErrorEnvelope {
    success: false;
    error: {
        code: string;
        message: string;
        details?: ApiErrorDetail[];
    };
}

export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
