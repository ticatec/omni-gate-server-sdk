import OmniServiceApi, {OmniGateConfigOptions} from "../core/OmniServiceApi";

/**
 * OmniGate 服务类（单例模式）
 *
 * 提供访问 OmniGate API 的所有方法
 *
 * @example
 * ```typescript
 * // 初始化服务
 * const omniService = OmniService.initialize({
 *   portal: 'https://api.omnigate.example.com',
 *   timeout: 30000
 * });
 *
 * // 获取实例
 * const service = OmniService.getInstance();
 *
 * // 调用 API
 * const token = await service.retrieveToken('tenant123', 'category1', 'user123');
 * ```
 */
export default class OmniService extends OmniServiceApi {

    /**
     * 单例实例
     * @private
     */
    private static instance: OmniService;

    /**
     * 私有构造函数，防止直接实例化
     * @private
     * @param conf
     */
    private constructor(conf: OmniGateConfigOptions) {
        super(conf);
    }

    /**
     * 获取 OmniService 单例实例
     * @returns OmniService 实例，如果未初始化则返回 undefined
     */
    static getInstance() {
        return OmniService.instance;
    }

    /**
     * 初始化 OmniService 单例实例
     * @returns OmniService 实例
     * @param conf
     */
    static initialize(conf: OmniGateConfigOptions) {
        if (!OmniService.instance) {
            OmniService.instance = new OmniService(conf);
        }
        return OmniService.instance;
    }

    /**
     * 把指定的微信员工和登录账号进行绑定
     * @param tenantCode - 租户代码
     * @param category - 分类
     * @param userTag - 用户标签（如企业微信用户ID）
     * @param accountCode - 登录账号代码
     * @returns 绑定结果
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
     * 刷新访问令牌
     * @param user - 用户信息对象
     * @returns 新的访问令牌
     */
    async refreshToken(user: any): Promise<any> {
        const headers = {"user": encodeURIComponent(JSON.stringify(user))};
        return (await this.axiosInst.get('/me/token', {headers})).data;
    }

    /**
     * 获取测试用的虚拟令牌
     * @param tenantCode - 租户代码
     * @param params - 请求参数，包含 wecomUserId 和 name 等信息
     * @returns 虚拟令牌
     */
    async retrieveDummyToken(tenantCode: string, params: any): Promise<any> {
        const headers = {"tenant-code": tenantCode};
        return (await this.axiosInst.get('/api/access/dummy', {params, headers})).data;
    }

    /**
     * 根据用户的 wecomId 换取 JWT token
     * @param tenantCode - 租户代码
     * @param category - 分类
     * @param userTag - 用户标签（如企业微信用户ID）
     * @returns JWT token 信息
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
     * 获取当前用户的动作菜单
     * @returns 用户的动作菜单列表
     */
    async getMyMenusActions(user: any) {
        const headers = {"user": encodeURIComponent(JSON.stringify(user))};
        return await this.get('/me/menus/actions');
    }
}