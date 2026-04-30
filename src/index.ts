/**
 * @omni-gate/server-sdk
 *
 * OmniGate 后端 HTTP 调用 SDK，用于方便其他服务调用 OmniGate 服务
 *
 * @packageDocumentation
 */

// 导出核心类
export {default as CommonServiceApi, OmniGateConfigOptions, OmniApiError} from './core/CommonServiceApi';

// 导出错误类（从 @ticatec/express-exception 重新导出）
export {default as HttpError} from '@ticatec/express-exception/lib/HttpError';
export {
    AppError,
    UnauthenticatedError,
    InsufficientPermissionError,
    IllegalParameterError,
    ActionNotFoundError,
    TimeoutError,
    ProxyError,
    ServiceUnavailableError
} from '@ticatec/express-exception';

// 导出服务类
export {default as OmniService} from './services/OmniService';

// 默认导出
export {default} from './services/OmniService';