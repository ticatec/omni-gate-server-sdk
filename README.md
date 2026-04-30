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

// 或者直接使用 OmniServiceApi
import {OmniServiceApi} from '@omni-gate/server-sdk';

const api = new OmniServiceApi({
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
const menus = await omniService.getMyMenusActions();
```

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

获取测试用的虚拟令牌。

**参数:**
- `tenantCode` (string) - 租户代码
- `params` (any) - 请求参数，包含 wecomUserId 和 name 等信息

**返回:** 虚拟令牌

---

##### `getMyMenusActions()`

获取当前用户的动作菜单。

**返回:** 用户的动作菜单列表

---

### OmniServiceApi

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