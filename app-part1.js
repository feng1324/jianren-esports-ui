/* ================= 基础工具 ================= */
function pad(n){ return String(n).padStart(2,'0'); }
function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()); }
function dayLabel(dateStr){
  const d = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diff = Math.round((d.getTime() - t0) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === 2) return '后天';
  return ['周日','周一','周二','周三','周四','周五','周六'][d.getDay()];
}
function shortDate(d){ return d.slice(5).replace('-', '/'); }
function fen2yuan(f){ return (Number(f || 0) / 100).toFixed(2); }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ================= 示例数据 ================= */
const DAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(Date.now() + i * 86400000);
  const key = ymd(d);
  return { date: key, label: dayLabel(key), short: shortDate(key) };
});
const SLOT_TIMES = ['20:00', '21:00', '22:00'];
const REMAIN_TABLE = [
  [2, 1, 0],
  [1, 2, 1],
  [3, 0, 2],
  [0, 2, 1],
  [2, 1, 2],
  [1, 3, 0],
  [0, 1, 1],
];
function slotsOfDay(idx){
  return SLOT_TIMES.map((t, j) => {
    const endH = String(Number(t.slice(0,2)) + 1).padStart(2,'0') + ':00';
    return {
      _id: DAYS[idx].date + '_' + t.replace(':',''),
      date: DAYS[idx].date, timeLabel: t, remain: REMAIN_TABLE[idx][j], capacity: 3,
      status: 'OPEN', start: DAYS[idx].date + ' ' + t, end: DAYS[idx].date + ' ' + endH,
    };
  });
}

const SERVICES = [
  { _id: 'svc_delta_33', title: '三角洲行动 3×3 安全箱任务（33）', price_fen: 9900, duration_min: 60,
    includes: ['3×3 任务路线规划', '同局跟车推进', '收集者 / 命运契约协助'],
    excludes: ['索要账号密码', '外挂脚本', '代登录操作'] },
  { _id: 'svc_delta_loot', title: '三角洲行动 跑刀摸金（一场）', price_fen: 3900, duration_min: 60,
    includes: ['跑刀进图路线', '保险箱点位', '撤离掩护'],
    excludes: ['上号代登录', '外挂脚本', '账号托管'] },
];
const SERVICE = SERVICES[0];
function curSvc(){ return SERVICES.find(s => s._id === state.serviceId) || SERVICES[0]; }

const ORDERS = [
  { order_no: 'JR26121718451203', status: 'SCHEDULED', start_at: DAYS[1].date + ' 20:00', amount_fen: 9900, remark: '想推进 3×3 收集者阶段', title: SERVICES[0].title },
  { order_no: 'JR26121718223309', status: 'WAIT_ACCEPT_SLOT', start_at: DAYS[2].date + ' 20:00', amount_fen: 3900, remark: '', title: SERVICES[1].title },
  { order_no: 'JR26121719004422', status: 'PENDING_PAY', start_at: DAYS[3].date + ' 21:00', amount_fen: 9900, remark: '', title: SERVICES[0].title, pay_deadline: Date.now() + 14 * 60 * 1000 + 32000 },
  { order_no: 'JR26121619304521', status: 'WAIT_ACCEPT', start_at: DAYS[0].date + ' 20:00', amount_fen: 3900, remark: '第一次跑刀，求带撤离', title: SERVICES[1].title },
  { order_no: 'JR26121517552018', status: 'DONE', start_at: ymd(new Date(Date.now() - 2 * 86400000)) + ' 21:00', amount_fen: 9900, remark: '', title: SERVICES[0].title },
  { order_no: 'JR26121416301177', status: 'REFUNDED', start_at: ymd(new Date(Date.now() - 3 * 86400000)) + ' 20:00', amount_fen: 3900, remark: '', title: SERVICES[1].title },
];

const ADMIN_ORDERS = [
  { order_no: 'JR26121718223309', status: 'WAIT_ACCEPT_SLOT', start_at: DAYS[1].date + ' 20:00', amount_fen: 3900, remark: '零号大坝跑刀路线', title: SERVICES[1].title, openid: 'oX7d5wY2kQ9sA1bC3dE5fG7hI9jK', logs: [
    { from: '创建', to: '待确认收款', actor: 'CUSTOMER', reason: '下单' },
    { from: 'PENDING_PAY', to: 'WAIT_ACCEPT_SLOT', actor: 'ADMIN', reason: '线下收款确认' },
  ]},
  { order_no: 'JR26121718451203', status: 'SCHEDULED', start_at: DAYS[1].date + ' 20:00', amount_fen: 9900, remark: '', title: SERVICES[0].title, openid: 'oX7d5wY2kQ9sA1bC3dE5fG7hI9jK', logs: [
    { from: 'WAIT_ACCEPT_SLOT', to: 'SCHEDULED', actor: 'CUSTOMER', reason: '客户确认档期' },
  ]},
  { order_no: 'JR26121720115566', status: 'SERVING', start_at: DAYS[0].date + ' 21:00', amount_fen: 9900, remark: '卡在收集者阶段', title: SERVICES[0].title, openid: 'oQ2a8sD4fG6hJ8kL0zX2cV4bN6mM', logs: [
    { from: 'SCHEDULED', to: 'SERVING', actor: 'ADMIN', reason: '开始服务' },
  ]},
  { order_no: 'JR26121619304521', status: 'WAIT_ACCEPT', start_at: DAYS[0].date + ' 20:00', amount_fen: 3900, remark: '第一次跑刀，求带撤离', title: SERVICES[1].title, openid: 'oQ2a8sD4fG6hJ8kL0zX2cV4bN6mM', proof_file_id: 'cloud://prod/proof/JR26121619304521.jpg', logs: [
    { from: 'SERVING', to: 'WAIT_ACCEPT', actor: 'ADMIN', reason: '上传凭证并完成' },
  ]},
  { order_no: 'JR26121719004422', status: 'PENDING_PAY', start_at: DAYS[3].date + ' 21:00', amount_fen: 9900, remark: '', title: SERVICES[0].title, openid: 'oM3n5bV7cX9zA1sD2fG4hJ6kL8pQ', logs: [
    { from: '创建', to: 'PENDING_PAY', actor: 'CUSTOMER', reason: '下单' },
  ]},
];

const STATUS_TEXT = {
  PENDING_PAY: '待确认收款', WAIT_ACCEPT_SLOT: '待确认', SCHEDULED: '已排期', SERVING: '服务中',
  WAIT_ACCEPT: '待验收', DONE: '已完成', REFUNDING: '退款中', REFUNDED: '已退款', CLOSED: '已关闭',
};
function tagClass(s){
  if (s === 'DONE') return 'ok';
  if (s === 'CLOSED' || s === 'REFUNDED') return 'gray';
  if (s === 'PENDING_PAY' || s === 'REFUNDING') return 'warn';
  return '';
}
function maskId(id){ const s = String(id || ''); return s.length <= 8 ? '****' : s.slice(0,4) + '****' + s.slice(-4); }

const NAV = [
  { group: 'user', id: 'home', label: '首页 · 预约' },
  { group: 'user', id: 'service', label: '服务详情' },
  { group: 'user', id: 'booking', label: '下单确认' },
  { group: 'user', id: 'pay-result', label: '支付结果（待确认）' },
  { group: 'user', id: 'pay-result-paid', label: '支付结果（已支付）' },
  { group: 'user', id: 'mine', label: '我的' },
  { group: 'user', id: 'orders', label: '订单列表' },
  { group: 'user', id: 'detail', label: '订单详情' },
  { group: 'user', id: 'review', label: '评价服务' },
  { group: 'user', id: 'agreement', label: '服务协议 / 退款规则' },
  { group: 'admin', id: 'admin-dashboard', label: '看板' },
  { group: 'admin', id: 'admin-orders', label: '订单管理' },
  { group: 'admin', id: 'admin-order-detail', label: '订单详情（接单台）' },
  { group: 'admin', id: 'admin-slots', label: '档期设置' },
  { group: 'admin', id: 'admin-finance', label: '流水与对账' },
  { group: 'admin', id: 'admin-settings', label: '参数与开关' },
];
const TITLES = {
  home: '疾刃电竞', service: '服务详情', booking: '确认预约', 'pay-result': '支付结果', 'pay-result-paid': '支付结果',
  mine: '我的', orders: '我的订单', detail: '订单详情', review: '评价服务', agreement: '服务协议',
  'admin-dashboard': '接单台', 'admin-orders': '订单管理', 'admin-order-detail': '订单详情',
  'admin-slots': '档期设置', 'admin-finance': '流水与对账', 'admin-settings': '参数与开关',
};

/* ================= 状态 ================= */
const state = {
  page: 'home', history: [],
  homeDay: 0, homeSlot: null,
  serviceId: SERVICES[0]._id,
  serviceDay: 0, serviceSlot: null,
  booking: { dayIdx: 1, time: '20:00', remark: '', agreed: false, ageChecked: false, paying: false },
  orderTab: '', orderNo: 'JR26121718451203',
  adminTab: 'WAIT_ACCEPT_SLOT', adminOrderNo: 'JR26121718223309',
  review: { stars: 5, picked: [], content: '' },
  adminSettings: { offline: true, booking_open: true, auto_confirm_slot: false, max_advance_days: 14, pay_timeout_min: 15, accept_hours: 48, offline_pay_timeout_min: 1440 },
  slotsDate: DAYS[1].date,
  adminSlots: [
    { _id: 's1', timeLabel: '20:00 - 21:00', remain: 2, capacity: 2, status: 'OPEN' },
    { _id: 's2', timeLabel: '21:00 - 22:00', remain: 1, capacity: 2, status: 'OPEN' },
    { _id: 's3', timeLabel: '22:00 - 23:00', remain: 0, capacity: 1, status: 'CLOSED' },
  ],
};

/* ================= 通用渲染 ================= */
function renderSidebar(){
  const sel = document.getElementById('mobileNav');
  if (sel){
    if (!sel.options.length){
      NAV.forEach(item => {
        const o = document.createElement('option');
        o.value = item.id;
        o.textContent = (item.group === 'user' ? '用户端 · ' : '接单台 · ') + item.label;
        sel.appendChild(o);
      });
    }
    sel.value = state.page;
  }
  const navUser = document.getElementById('navUser');
  const navAdmin = document.getElementById('navAdmin');
  navUser.querySelectorAll('.nav-btn').forEach(n => n.remove());
  navAdmin.querySelectorAll('.nav-btn').forEach(n => n.remove());
  let u = 0, a = 0;
  NAV.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'nav-btn' + (state.page === item.id ? ' on' : '');
    const idx = item.group === 'user' ? ++u : ++a;
    btn.innerHTML = '<span>' + item.label + '</span><span class="idx">' + pad(idx) + '</span>';
    btn.onclick = () => openPage(item.id);
    (item.group === 'user' ? navUser : navAdmin).appendChild(btn);
  });
}
function openPage(id, pushHistory){
  if (pushHistory !== false && state.page !== id) state.history.push(state.page);
  state.page = id;
  if (id === 'home' || id === 'mine') state.history = [];
  render();
  const sc = document.getElementById('screen');
  if (sc) sc.scrollTop = 0;
}
function switchTab(id){ state.history = []; state.page = id; render(); document.getElementById('screen').scrollTop = 0; }
function goBack(){
  if (!state.history.length) return;
  state.page = state.history.pop();
  render();
  document.getElementById('screen').scrollTop = 0;
}
function go(page, push){ openPage(page, push); }
function toast(msg, ms){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), ms || 1700);
}
