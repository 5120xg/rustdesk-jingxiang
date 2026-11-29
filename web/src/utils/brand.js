export const APP_NAME = 'rust管理中心'

const zh = {
  logoutFailed: '未能退出当前会话，请重试。', details: '详情', selected: '已选', exportLimit: '记录过多，请缩小筛选范围（每次最多 10,000 条）。', exporting: '正在导出…', empty: '暂无符合筛选条件的记录', listFailed: '列表加载失败，请重试。', timeout: '等待时间过长，请重试。', cancelExport: '取消导出', webClientNote: '浏览器远控使用独立会话，首次连接时请在 Web Client 登录。',
  access: '远程运维工作台', login: '登录管理中心', subtitle: '使用你的组织账号进入管理控制台。',
  hero: '远程支持，井然有序', description: '集中管理远程设备、访问权限和审计记录。',
  devices: '远程设备', accounts: '权限与账号', audit: '连接与审计', password: '显示密码', hidePassword: '隐藏密码',
  refreshCode: '刷新验证码', loading: '正在加载登录方式…', unavailable: '暂时无法加载登录方式，请重试。',
  disabled: '当前没有可用的登录方式，请联系管理员。', retry: '重试', required: '请填写此项。',
  invalid: '登录失败，请检查填写的信息后重试。', throttled: '尝试次数过多，请稍后重试。',
  workspace: '工作台', navigation: '主导航', theme: '切换深色模式', account: '账号菜单', tabs: '已打开的页面',
  close: '关闭', skip: '跳到主要内容', openTasks: '常用操作', contact: '账号资料', identity: '登录身份',
  controls: '账号与安全', accessDescription: '更新当前账号的密码和身份提供方绑定。',
  noProviders: '尚未配置身份提供方。', announcements: '工作台公告', overview: '工作台概览',
  overviewHelp: '从这里查看账号资料，或进入有权限使用的管理功能。',
  focusDevices: '查看和管理远程设备', focusUsers: '管理账号和访问权限', focusAudit: '查阅连接审计记录',
  focusPersonal: '查看账号关联的设备', noEmail: '未设置', personal: '我的空间',
  headingUsers: '查找、添加或维护管理中心账号。', noUsers: '没有匹配的账号', loadUsers: '无法加载账号列表，请重试。',
  viewAccount: '查看账号资料', errorTitle: '无法完成请求',
}
const en = {
  logoutFailed: 'Could not sign out. Try again.', details: 'Details', selected: 'Selected', exportLimit: 'Narrow your filters to export up to 10,000 records at a time.', exporting: 'Exporting…', empty: 'No matching records', listFailed: 'Records could not load. Try again.', timeout: 'The request took too long. Try again.', cancelExport: 'Cancel export', webClientNote: 'The Web Client has its own session. Sign in there the first time you connect.',
  access: 'Remote operations', login: 'Sign in', subtitle: 'Use your organization account to access the console.',
  hero: 'Remote support, under control', description: 'Manage remote devices, access and audit records in one workspace.',
  devices: 'Remote devices', accounts: 'Accounts & access', audit: 'Connections & audit', password: 'Show password',
  hidePassword: 'Hide password', refreshCode: 'Refresh verification image', loading: 'Loading sign-in options…',
  unavailable: 'Sign-in options could not load. Try again.', disabled: 'No sign-in method is available. Contact your administrator.',
  retry: 'Try again', required: 'Fill in this field.', invalid: 'Sign-in failed. Check your details and try again.',
  throttled: 'Too many attempts. Try again later.', workspace: 'Workspace', navigation: 'Main navigation', theme: 'Toggle dark mode',
  account: 'Account menu', tabs: 'Open pages', close: 'Close', skip: 'Skip to main content', openTasks: 'Quick access',
  contact: 'Account details', identity: 'Identity', controls: 'Account & security', accessDescription: 'Manage your password and linked identity providers.',
  noProviders: 'No identity providers are configured.', announcements: 'Workspace announcements', overview: 'Workspace overview',
  overviewHelp: 'Review your account details or open the tools you have access to.',
  focusDevices: 'View and manage remote devices', focusUsers: 'Manage accounts and access', focusAudit: 'Review connection records',
  focusPersonal: 'View devices linked to your account', noEmail: 'Not set', personal: 'My workspace',
  headingUsers: 'Find, add and maintain management accounts.', noUsers: 'No matching accounts', loadUsers: 'Accounts could not load. Try again.',
  viewAccount: 'View account details', errorTitle: 'Request could not be completed',
}
const tw = { ...zh, access: '遠端運維工作台', login: '登入管理中心', subtitle: '使用組織帳號進入管理控制台。',
  hero: '遠端支援，井然有序', description: '集中管理遠端裝置、存取權限和稽核記錄。', devices: '遠端裝置',
  accounts: '權限與帳號', audit: '連線與稽核', loading: '正在載入登入方式…', workspace: '工作台', navigation: '主導覽',
  identity: '登入身分', overview: '工作台概覽', controls: '帳號與安全', contact: '帳號資料', noEmail: '未設定' }
export function consoleText(lang, key) {
  const locale = lang === 'zh-TW' ? tw : lang?.startsWith('zh') ? zh : en
  return locale[key] || en[key] || key
}
