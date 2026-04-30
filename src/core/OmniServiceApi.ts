import axios, {AxiosInstance, AxiosRequestConfig} from "axios";
import log4js, {Logger} from "log4js";

/**
 * OmniGate SDK 配置选项
 */
export interface OmniGateConfigOptions {
    /**
     * OmniGate 服务的基础 URL（必需）
     */
    portal: string;

    /**
     * 请求超时时间（毫秒），默认 120000ms（2分钟）
     */
    timeout?: number;

    /**
     * 是否启用调试日志，默认 false
     */
    debug?: boolean;
}

/**
 * OmniGate API 基础类
 *
 * 提供基础的 HTTP 请求方法和拦截器配置
 *
 * @example
 * ```typescript
 * const api = new OmniServiceApi({
 *   portal: 'https://api.omnigate.example.com',
 *   timeout: 30000,
 *   debug: true
 * });
 * ```
 */
export default class OmniServiceApi {
    /**
     * Axios 实例
     */
    protected axiosInst: AxiosInstance;

    /**
     * Log4js Logger 实例
     */
    protected logger: Logger = log4js.getLogger("OmniClient");

    /**
     * 创建 OmniGate API 实例
     * @param config - 配置选项
     */
    constructor(conf: OmniGateConfigOptions) {
        this.axiosInst = axios.create({
            baseURL: conf.portal,
            headers: {"content-type": "application/json"},
            timeout: conf.timeout ?? 60 * 1000 * 2
        });
        this.logger.info("Create OmniGate service api.")
        this.setupInterceptors();
    }

    /**
     * 设置请求和响应拦截器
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
                return Promise.reject(error);
            }
        );
    }

    /**
     * 发送 GET 请求
     * @template T - 响应数据类型
     * @param url - 请求 URL
     * @param config - Axios 请求配置
     * @returns 请求响应数据
     */
    protected async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.get<T>(url, config)).data;
    }

    /**
     * 发送 POST 请求
     * @template T - 响应数据类型
     * @param url - 请求 URL
     * @param data - 请求体数据
     * @param config - Axios 请求配置
     * @returns 请求响应数据
     */
    protected async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.post<T>(url, data, config)).data;
    }

    /**
     * 发送 PUT 请求
     * @template T - 响应数据类型
     * @param url - 请求 URL
     * @param data - 请求体数据
     * @param config - Axios 请求配置
     * @returns 请求响应数据
     */
    protected async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.put<T>(url, data, config)).data;
    }

    /**
     * 发送 DELETE 请求
     * @template T - 响应数据类型
     * @param url - 请求 URL
     * @param config - Axios 请求配置
     * @returns 请求响应数据
     */
    protected async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.delete<T>(url, config)).data;
    }

    /**
     * 发送 PATCH 请求
     * @template T - 响应数据类型
     * @param url - 请求 URL
     * @param data - 请求体数据
     * @param config - Axios 请求配置
     * @returns 请求响应数据
     */
    protected async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await this.axiosInst.patch<T>(url, data, config)).data;
    }
}