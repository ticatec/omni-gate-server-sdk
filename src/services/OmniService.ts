import CommonServiceApi, {OmniGateConfigOptions} from "../core/CommonServiceApi";

/**
 * OmniGate Service (Singleton Pattern)
 *
 * Provides access to all OmniGate API methods
 *
 * @example
 * ```typescript
 * // Initialize service
 * const omniService = OmniService.initialize({
 *   portal: 'https://api.omnigate.example.com',
 *   timeout: 30000
 * });
 *
 * // Get instance
 * const service = OmniService.getInstance();
 *
 * // Call API
 * const token = await service.retrieveToken('tenant123', 'category1', 'user123');
 * ```
 */
export default class OmniService extends CommonServiceApi {

    /**
     * Singleton instance
     * @private
     */
    private static instance: OmniService;

    /**
     * Private constructor to prevent direct instantiation
     * @param config - Configuration options
     * @private
     */
    private constructor(config: OmniGateConfigOptions) {
        super(config);
    }

    /**
     * Get OmniService singleton instance
     * @returns OmniService instance, or undefined if not initialized
     */
    static getInstance() {
        return OmniService.instance;
    }

    /**
     * Initialize OmniService singleton instance
     * @param config - Configuration options
     * @returns OmniService instance
     */
    static initialize(config: OmniGateConfigOptions) {
        if (!OmniService.instance) {
            OmniService.instance = new OmniService(config);
        }
        return OmniService.instance;
    }

    /**
     * Link user account with login account
     * @param tenantCode - Tenant code
     * @param category - Category
     * @param userTag - User tag (e.g., WeCom user ID, employee ID)
     * @param accountCode - Login account code
     * @returns Binding result
     */
    async linkOmniAccount(tenantCode: string, category: string, userTag: string, accountCode: string): Promise<any> {
        const data = {
            userTag,
            accountCode,
            category
        };
        const headers = {"tenant-code": tenantCode};
        return (await this.axiosInst.post('/api/access/account/tags', data, {headers})).data;
    }

    /**
     * Refresh access token
     * @param user - User information object
     * @returns New access token
     */
    async refreshToken(user: any): Promise<any> {
        const headers = {"user": encodeURIComponent(JSON.stringify(user))};
        return (await this.axiosInst.get('/me/token', {headers})).data;
    }

    /**
     * Retrieve dummy user token for system operations
     * @param tenantCode - Tenant code
     * @param params - Request parameters, including userId, name, etc.
     * @returns Dummy user token for system operations
     */
    async retrieveDummyToken(tenantCode: string, params: any): Promise<any> {
        const headers = {"tenant-code": tenantCode};
        return (await this.axiosInst.get('/api/access/dummy', {params, headers})).data;
    }

    /**
     * Exchange JWT token based on user tag
     * @param tenantCode - Tenant code
     * @param category - Category
     * @param userTag - User tag (e.g., employee ID, username)
     * @returns JWT token information
     */
    async retrieveToken(tenantCode: string, category: string, userTag: string) {
        const params = {
            user: userTag,
            category
        };
        const headers = {"tenant-code": tenantCode};
        return (await this.axiosInst.get('/api/access', {params, headers})).data;
    }

    /**
     * Get current user's authorized action menus
     * @param user - User information object
     * @returns User's authorized action menu list
     */
    async getMyAuthorizedMenus(user: any) {
        const headers = {"user": encodeURIComponent(JSON.stringify(user))};
        return await this.get('/me/menus/actions', {headers});
    }
}