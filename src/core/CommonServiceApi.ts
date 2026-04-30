import axios, {AxiosInstance, AxiosRequestConfig} from "axios";
import log4js, {Logger} from "log4js";
import ErrorResponse from "@ticatec/express-exception/lib/ErrorResponse";
import HttpError from "@ticatec/express-exception/lib/HttpError";
import {
    AppError,
    UnauthenticatedError,
    InsufficientPermissionError,
    IllegalParameterError,
    ActionNotFoundError,
    TimeoutError,
    ProxyError,
    ServiceUnavailableError
} from "@ticatec/express-exception";

/**
 * OmniGate SDK Configuration Options
 */
export interface OmniGateConfigOptions {
    /**
     * Base URL of the OmniGate service (required)
     */
    portal: string;

    /**
     * Request timeout in milliseconds, default 120000ms (2 minutes)
     */
    timeout?: number;

    /**
     * Enable debug logging, default false
     */
    debug?: boolean;
}

/**
 * OmniGate API Error Class
 */
export class OmniApiError extends Error {
    /**
     * HTTP status code
     */
    public readonly statusCode: number;

    /**
     * Error code
     */
    public readonly code: number;

    /**
     * Error response data
     */
    public readonly errorResponse?: ErrorResponse;

    /**
     * Whether it's a network error
     */
    public readonly isNetworkError: boolean;

    constructor(message: string, statusCode: number, errorResponse?: ErrorResponse, isNetworkError: boolean = false) {
        super(message);
        this.name = 'OmniApiError';
        this.statusCode = statusCode;
        this.code = errorResponse?.code ?? -1;
        this.errorResponse = errorResponse;
        this.isNetworkError = isNetworkError;

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, OmniApiError);
        }
    }

    /**
     * Check if it's a business logic error (HTTP 500)
     */
    isBusinessLogicError(): boolean {
        return this.statusCode === 500;
    }

    /**
     * Check if it's an authentication error (HTTP 401)
     */
    isAuthenticationError(): boolean {
        return this.statusCode === 401;
    }

    /**
     * Check if it's an authorization error (HTTP 403)
     */
    isAuthorizationError(): boolean {
        return this.statusCode === 403;
    }

    /**
     * Check if it's a not found error (HTTP 404)
     */
    isNotFoundError(): boolean {
        return this.statusCode === 404;
    }

    /**
     * Check if it's a bad request error (HTTP 400)
     */
    isBadRequestError(): boolean {
        return this.statusCode === 400;
    }

    /**
     * Check if it's a timeout error (HTTP 408)
     */
    isTimeoutError(): boolean {
        return this.statusCode === 408;
    }

    /**
     * Check if it's a service unavailable error (HTTP 503)
     */
    isServiceUnavailableError(): boolean {
        return this.statusCode === 503;
    }

    /**
     * Convert to JSON object
     */
    toJSON() {
        return {
            name: this.name,
            message: this.message,
            statusCode: this.statusCode,
            code: this.code,
            isNetworkError: this.isNetworkError,
            errorResponse: this.errorResponse,
        };
    }

    /**
     * Convert to string
     */
    toString(): string {
        const parts = [`${this.name}: ${this.message}`];
        parts.push(`HTTP ${this.statusCode}`);
        if (this.code !== undefined) {
            parts.push(`Code: ${this.code}`);
        }
        if (this.errorResponse?.path && this.errorResponse?.method) {
            parts.push(`${this.errorResponse.method} ${this.errorResponse.path}`);
        }
        return parts.join(' | ');
    }
}

/**
 * OmniGate API Base Class
 *
 * Provides basic HTTP request methods and interceptor configuration
 *
 * @example
 * ```typescript
 * const api = new CommonServiceApi({
 *   portal: 'https://api.omnigate.example.com',
 *   timeout: 30000,
 *   debug: true
 * });
 * ```
 */
export default class CommonServiceApi {
    /**
     * Axios instance
     */
    protected axiosInst: AxiosInstance;

    /**
     * Log4js Logger instance
     */
    protected logger: Logger = log4js.getLogger("OmniClient");

    /**
     * Create OmniGate API instance
     * @param config - Configuration options
     */
    constructor(config: OmniGateConfigOptions) {
        this.axiosInst = axios.create({
            baseURL: config.portal,
            headers: {"content-type": "application/json"},
            timeout: config.timeout ?? 60 * 1000 * 2
        });
        this.logger.info("Create OmniGate service api.")
        this.setupInterceptors();
    }

    /**
     * Setup request and response interceptors
     * @private
     */
    private setupInterceptors() {
        this.axiosInst.interceptors.request.use(
            (config) => {
                this.logger.debug(`[Request] ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            },
            (error) => {
                this.logger.error('[Request Error]', error);
                return Promise.reject(error);
            }
        );

        this.axiosInst.interceptors.response.use(
            (response) => {
                this.logger.debug(`[Response] ${response.status} ${response.config.url}`);
                return response;
            },
            (error) => {
                this.logger.error('[Response Error]', error.message);

                // Handle network errors (no response)
                if (!error.response) {
                    return Promise.reject(error);
                }

                // Handle API error responses, throw corresponding error class based on statusCode
                const statusCode = error.response.status;
                const data = error.response.data as ErrorResponse;

                let apiError: Error;

                switch (statusCode) {
                    case 400:
                        // Bad Request - Invalid parameters
                        apiError = new IllegalParameterError(data?.message || 'Invalid request parameters');
                        break;
                    case 401:
                        // Unauthorized - Authentication failed
                        apiError = new UnauthenticatedError();
                        break;
                    case 403:
                        // Forbidden - Insufficient permissions
                        apiError = new InsufficientPermissionError();
                        break;
                    case 404:
                        // Not Found - Resource not found
                        apiError = new ActionNotFoundError();
                        break;
                    case 408:
                        // Request Timeout - Request timeout
                        apiError = new TimeoutError();
                        break;
                    case 500:
                        // Internal Server Error - Business logic error
                        // Use code from ErrorResponse, default to -1 if not available
                        const errorCode = data?.code ?? -1;
                        apiError = new AppError(errorCode, data?.message || 'Internal server error');
                        break;
                    case 502:
                        // Bad Gateway - Proxy error
                        apiError = new ProxyError();
                        break;
                    case 503:
                        // Service Unavailable - Service unavailable
                        apiError = new ServiceUnavailableError();
                        break;
                    default:
                        // Other errors, create generic HttpError
                        apiError = new HttpError(data?.message || error.message, statusCode);
                        break;
                }

                // Attach ErrorResponse information to error object
                if (data) {
                    (apiError as any).errorResponse = data;
                }

                return Promise.reject(apiError);
            }
        );
    }

    /**
     * Send GET request
     * @template T - Response data type
     * @param url - Request URL
     * @param config - Axios request configuration
     * @returns Response data
     */
    protected async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.get<T>(url, config)).data;
    }

    /**
     * Send POST request
     * @template T - Response data type
     * @param url - Request URL
     * @param data - Request body data
     * @param config - Axios request configuration
     * @returns Response data
     */
    protected async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.post<T>(url, data, config)).data;
    }

    /**
     * Send PUT request
     * @template T - Response data type
     * @param url - Request URL
     * @param data - Request body data
     * @param config - Axios request configuration
     * @returns Response data
     */
    protected async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.put<T>(url, data, config)).data;
    }

    /**
     * Send DELETE request
     * @template T - Response data type
     * @param url - Request URL
     * @param config - Axios request configuration
     * @returns Response data
     */
    protected async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.delete<T>(url, config)).data;
    }

    /**
     * Send PATCH request
     * @template T - Response data type
     * @param url - Request URL
     * @param data - Request body data
     * @param config - Axios request configuration
     * @returns Response data
     */
    protected async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.patch<T>(url, data, config)).data;
    }
}