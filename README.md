# @omni-gate/server-sdk

OmniGate Backend Server SDK for HTTP API calls, making it easy for other services to access OmniGate services.

[中文文档](./README_CN.md)

## Installation

```bash
npm install @omni-gate/server-sdk
```

## Quick Start

### Initialize Service

```typescript
import {OmniService} from '@omni-gate/server-sdk';

// Initialize service (Singleton pattern)
const omniService = OmniService.initialize({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000,
  debug: false
});

// Or use CommonServiceApi directly
import {CommonServiceApi} from '@omni-gate/server-sdk';

const api = new CommonServiceApi({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000,
  debug: true
});
```

### Usage Examples

```typescript
import {OmniService} from '@omni-gate/server-sdk';

// Initialize (only needs to be done once)
const service = OmniService.initialize({
  portal: 'https://api.omnigate.example.com',
  timeout: 30000
});

// Get instance (can be called anywhere)
const omniService = OmniService.getInstance();

// Exchange JWT token with user tag
const token = await omniService.retrieveToken('tenant123', 'wecom', 'user123');

// Link WeCom employee with account
await omniService.linkOmniAccount('tenant123', 'wecom', 'wecomUserId', 'accountCode');

// Refresh access token
const newToken = await omniService.refreshToken(userInfo);

// Retrieve dummy token for testing
const dummyToken = await omniService.retrieveDummyToken('tenant123', {
  wecomUserId: 'user123',
  name: 'Test User'
});

// Get current user's authorized action menus
const menus = await omniService.getMyAuthorizedMenus(user);
```

### Error Handling

The SDK provides comprehensive error handling. All API calls may throw `OmniApiError` exceptions:

```typescript
import {OmniService, OmniApiError} from '@omni-gate/server-sdk';

const service = OmniService.getInstance();

try {
  const token = await service.retrieveToken('tenant123', 'wecom', 'user123');
} catch (error) {
  if (error instanceof OmniApiError) {
    // Check error type
    if (error.isNetworkError()) {
      console.error('Network error:', error.message);
    } else if (error.isAuthenticationError()) {
      console.error('Authentication failed, please login again');
    } else if (error.isAuthorizationError()) {
      console.error('Insufficient permissions');
    } else if (error.isBusinessLogicError()) {
      console.error('Business logic error:', error.message);
      console.error('Error code:', error.code);
    } else if (error.isNotFoundError()) {
      console.error('Resource not found');
    } else if (error.isBadRequestError()) {
      console.error('Invalid request parameters:', error.message);
    }

    // View complete error information
    console.error('Error details:', error.toJSON());
    console.error('Error string:', error.toString());

    // Access original error response (if available)
    if (error.errorResponse) {
      console.error('Request path:', error.errorResponse.path);
      console.error('Request method:', error.errorResponse.method);
      console.error('Timestamp:', error.errorResponse.timestamp);
      console.error('Client IP:', error.errorResponse.client);
    }
  }
}
```

#### OmniApiError Class

`OmniApiError` is the SDK's error class with the following properties and methods:

**Properties:**
- `statusCode` - HTTP status code
- `code` - Business error code (from server)
- `errorResponse` - Complete error response object
- `isNetworkError` - Whether it's a network error

**Methods:**
- `isBusinessLogicError()` - Check if it's a business logic error (HTTP 500)
- `isAuthenticationError()` - Check if it's an authentication error (HTTP 401)
- `isAuthorizationError()` - Check if it's an authorization error (HTTP 403)
- `isNotFoundError()` - Check if it's a not found error (HTTP 404)
- `isBadRequestError()` - Check if it's a bad request error (HTTP 400)
- `isTimeoutError()` - Check if it's a timeout error (HTTP 408)
- `isServiceUnavailableError()` - Check if it's a service unavailable error (HTTP 503)
- `toJSON()` - Convert to JSON object
- `toString()` - Convert to string

## API Methods

### OmniService

Service class (Singleton pattern) that provides access to all OmniGate API methods.

#### Static Methods

##### `initialize(config?: OmniGateConfigOptions): OmniService`

Initialize the OmniService singleton instance.

**Parameters:**
- `config.portal` (string) - Base URL of the OmniGate service (required)
- `config.timeout` (number, optional) - Request timeout in milliseconds, default 120000ms
- `config.debug` (boolean, optional) - Enable debug logging, default false

**Returns:** `OmniService` instance

---

##### `getInstance(): OmniService`

Get the OmniService singleton instance.

**Returns:** `OmniService` instance, or undefined if not initialized

---

#### Instance Methods

##### `retrieveToken(tenantCode: string, category: string, userTag: string)`

Exchange JWT token based on user's wecomId.

**Parameters:**
- `tenantCode` (string) - Tenant code
- `category` (string) - Category
- `userTag` (string) - User tag (e.g., WeCom user ID)

**Returns:** JWT token information

---

##### `linkOmniAccount(tenantCode: string, category: string, userTag: string, accountCode: string)`

Link a WeCom employee with a login account.

**Parameters:**
- `tenantCode` (string) - Tenant code
- `category` (string) - Category
- `userTag` (string) - User tag (e.g., WeCom user ID)
- `accountCode` (string) - Login account code

**Returns:** Binding result

---

##### `refreshToken(user: any)`

Refresh access token.

**Parameters:**
- `user` (any) - User information object

**Returns:** New access token

---

##### `retrieveDummyToken(tenantCode: string, params: any)`

Retrieve dummy user token for system operations.

**Parameters:**
- `tenantCode` (string) - Tenant code
- `params` (any) - Request parameters, including userId, name, etc.

**Returns:** Dummy user token for system operations

---

##### `getMyAuthorizedMenus(user: any)`

Get current user's authorized action menus.

**Parameters:**
- `user` (any) - User information object

**Returns:** User's action menu list

---

### CommonServiceApi

Base API class that provides low-level HTTP request methods. Use this class directly if you need more flexibility.

#### Constructor

```typescript
constructor(config: OmniGateConfigOptions)
```

**Parameters:**
- `config.portal` (string) - Base URL of the OmniGate service (required)
- `config.timeout` (number, optional) - Request timeout in milliseconds
- `config.debug` (boolean, optional) - Enable debug logging

#### Protected Methods

- `get<T>(url: string, config?: AxiosRequestConfig): Promise<T>` - Send GET request
- `post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - Send POST request
- `put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - Send PUT request
- `delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>` - Send DELETE request
- `patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>` - Send PATCH request

## Type Definitions

### OmniGateConfigOptions

```typescript
interface OmniGateConfigOptions {
  portal: string;        // Base URL of the OmniGate service (required)
  timeout?: number;      // Request timeout in milliseconds, default 120000
  debug?: boolean;       // Enable debug logging, default false
}
```

## Development

```bash
# Build
npm run build

# Clean build files
npm run clean

# Auto clean before build
npm run prepublishOnly
```

## Configuration

The SDK uses log4js for logging. When `debug` is set to `true`, detailed request and response logs will be output.

Log levels are automatically configured based on the `debug` setting:
- `debug: true` → Log level DEBUG
- `debug: false` or not set → Log level OFF

## License

MIT

## Author

Henry Feng <huili.f@gmail.com>

## Repository

https://github.com/ticatec/omni-gate-server-sdk