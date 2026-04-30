# @omni-gate/server-sdk

OmniGate 后端 HTTP 调用 SDK，用于方便其他服务调用 OmniGate 服务。

## 安装

```bash
npm install @omni-gate/server-sdk
```

## 快速开始

### 初始化服务

```typescript
import {OmniService} from '@omni-gate/server-sdk';

// 初始化服务（单例模式）
const omniService = OmniService.initialize({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000,
  debug: false
});

// 或者直接使用 CommonServiceApi
import {CommonServiceApi} from '@omni-gate/server-sdk';

const api = new CommonServiceApi({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000,
  debug: true
});
```

### 使用示例

```typescript
import {OmniService} from '@omni-gate/server-sdk';

// 初始化（只需执行一次）
const service = OmniService.initialize({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000
});

// 获取实例（可以在任何地方调用）
const omniService = OmniService.getInstance();

// 根据用户标签换取 JWT Token
const token = await omniService.retrieveToken('tenant123', 'wecom', 'user123');

// 绑定微信员工和登录账号
await omniService.linkOmniAccount('tenant123', 'wecom', 'wecomUserId', 'accountCode');

// 刷新访问令牌
const newToken = await omniService.refreshToken(userInfo);

// 获取测试用的虚拟令牌
const dummyToken = await omniService.retrieveDummyToken('tenant123', {
  wecomUserId: 'user123',
  name: 'Test User'
});

// 获取当前用户的动作菜单
const menus = await omniService.getMyAuthorizedMenus(user);
```

### 错误处理

SDK 提供了完善的错误处理机制，所有 API 调用都可能抛出 `OmniApiError` 异常：

```typescript
import {OmniService, OmniApiError} from '@omni-gate/server-sdk';

const service = OmniService.getInstance();

try {
  const token = await service.retrieveToken('tenant123', 'wecom', 'user123');
} catch (error) {
  if (error instanceof OmniApiError) {
    // 判断错误类型
    if (error.isNetworkError()) {
      console.error('网络错误:', error.message);
    } else if (error.isAuthenticationError()) {
      console.error('认证失败，请重新登录');
    } else if (error.isAuthorizationError()) {
      console.error('权限不足');
    } else if (error.isBusinessLogicError()) {
      console.error('业务逻辑错误:', error.message);
      console.error('错误码:', error.code);
    } else if (error.isNotFoundError()) {
      console.error('资源不存在');
    } else if (error.isBadRequestError()) {
      console.error('请求参数错误:', error.message);
    }

    // 查看完整错误信息
    console.error('错误详情:', error.toJSON());
    console.error('错误字符串:', error.toString());

    // 访问原始错误响应（如果有）
    if (error.errorResponse) {
      console.error('请求路径:', error.errorResponse.path);
      console.error('请求方法:', error.errorResponse.method);
      console.error('时间戳:', error.errorResponse.timestamp);
      console.error('客户端IP:', error.errorResponse.client);
    }
  }
}
```

#### OmniApiError 类

`OmniApiError` 是 SDK 的错误类，包含以下属性和方法：

**属性：**
- `statusCode` - HTTP 状态码
- `code` - 业务错误码（来自服务器）
- `errorResponse` - 完整的错误响应对象
- `isNetworkError` - 是否为网络错误

**方法：**
- `isBusinessLogicError()` - 是否为业务逻辑错误（HTTP 500）
- `isAuthenticationError()` - 是否为认证错误（HTTP 401）
- `isAuthorizationError()` - 是否为权限错误（HTTP 403）
- `isNotFoundError()` - 是否为资源未找到（HTTP 404）
- `isBadRequestError()` - 是否为参数错误（HTTP 400）
- `isTimeoutError()` - 是否为超时错误（HTTP 408）
- `isServiceUnavailableError()` - 是否为服务不可用（HTTP 503）
- `toJSON()` - 转换为 JSON 对象
- `toString()` - 转换为字符串

## API 方法

### OmniService

服务类（单例模式），提供访问 OmniGate API 的所有方法。

#### 静态方法

##### `initialize(config?: OmniGateConfigOptions): OmniService`

初始化 OmniService 单例实例。

**参数:**
- `config.portal` (string) - OmniGate 服务的基础 URL（必需）
- `config.timeout` (number, 可选) - 请求超时时间（毫秒），默认 120000ms
- `config.debug` (boolean, 可选) - 是否启用调试日志，默认 false

**返回:** `OmniService` 实例

---

##### `getInstance(): OmniService`

获取 OmniService 单例实例。

**返回:** `OmniService` 实例，如果未初始化则返回 undefined

---

#### 实例方法

##### `retrieveToken(tenantCode: string, category: string, userTag: string)`

根据用户的 wecomId 换取 JWT token。

**参数:**
- `tenantCode` (string) - 租户代码
- `category` (string) - 分类
- `userTag` (string) - 用户标签（如企业微信用户ID）

**返回:** JWT token 信息

---

##### `linkOmniAccount(tenantCode: string, category: string, userTag: string, accountCode: string)`

把指定的微信员工和登录账号进行绑定。

**参数:**
- `tenantCode` (string) - 租户代码
- `category` (string) - 分类
- `userTag` (string) - 用户标签（如企业微信用户ID）
- `accountCode` (string) - 登录账号代码

**返回:** 绑定结果

---

##### `refreshToken(user: any)`

刷新访问令牌。

**参数:**
- `user` (any) - 用户信息对象

**返回:** 新的访问令牌

---

##### `retrieveDummyToken(tenantCode: string, params: any)`

获取系统操作用的虚拟用户令牌。

**参数:**
- `tenantCode` (string) - 租户代码
- `params` (any) - 请求参数，包含 userId、name 等信息

**返回:** 虚拟用户令牌（用于系统操作）

---

##### `getMyAuthorizedMenus(user: any)`

获取当前用户有权限的动作菜单。

**参数:**
- `user` (any) - 用户信息对象

**返回:** 用户有权限的动作菜单列表

---

### CommonServiceApi

基础 API 类，提供底层的 HTTP 请求方法。如果需要更灵活的控制，可以直接使用此类。

#### 构造函数

```typescript
constructor(config: OmniGateConfigOptions)
```

**参数:**
- `config.portal` (string) - OmniGate 服务的基础 URL（必需）
- `config.timeout` (number, 可选) - 请求超时时间（毫秒）
- `config.debug` (boolean, 可选) - 是否启用调试日志

#### 保护方法

- `get<T>(url: string, config?: AxiosRequestConfig): Promise<T>` - 发送 GET 请求
- `post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - 发送 POST 请求
- `put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - 发送 PUT 请求
- `delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>` - 发送 DELETE 请求
- `patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - 发送 PATCH 请求

## 类型定义

### OmniGateConfigOptions

```typescript
interface OmniGateConfigOptions {
  portal: string;        // OmniGate 服务的基础 URL（必需）
  timeout?: number;      // 请求超时时间（毫秒），默认 120000
  debug?: boolean;       // 是否启用调试日志，默认 false
}
```

## 开发

```bash
# 构建
npm run build

# 清理构建文件
npm run clean

# 构建前自动清理
npm run prepublishOnly
```

## 配置说明

SDK 使用 log4js 进行日志记录。当 `debug` 设置为 `true` 时，会输出详细的请求和响应日志。

日志级别会根据 `debug` 配置自动设置：
- `debug: true` → 日志级别 DEBUG
- `debug: false` 或未设置 → 日志级别 OFF

## License

MIT