function pageAdminOrders(){
  const tabs = [ { label: '待确认', v: 'WAIT_ACCEPT_SLOT' }, { label: '已排期', v: 'SCHEDULED' }, { label: '服务中', v: 'SERVING' }, { label: '待验收', v: 'WAIT_ACCEPT' }, { label: '全部', v: '' } ];
  const list = ADMIN_ORDERS.filter(o => !state.adminTab || o.status === state.adminTab);
  const tabsHtml = tabs.map(t => '<div class="tab ' + (state.adminTab === t.v ? 'on' : '') + '" onclick="state.adminTab=\'' + t.v + '\';render()">' + t.label + '</div>').join('');
  const listHtml = list.length ? list.map(o => (
    '<div class="card" style="cursor:pointer" onclick="state.adminOrderNo=\'' + o.order_no + '\';go(\'admin-order-detail\',true)">' +
      '<div class="row"><span class="h2">' + o.title + '</span><span class="tag ' + tagClass(o.status) + '">' + (STATUS_TEXT[o.status] || o.status) + '</span></div>' +
      '<div class="sub mt8">' + o.start_at + '</div>' +
      '<div class="row mt8"><span class="sub">' + o.order_no + ' · ' + maskId(o.openid) + '</span><span class="price">¥' + fen2yuan(o.amount_fen) + '</span></div></div>'
  )).join('') : '<div class="empty"><div class="empty-title">没有符合条件的订单</div></div>';
  return '<div class="page"><div class="tabs ad-tabs">' + tabsHtml + '</div>' + listHtml + '</div>';
}
function pageAdminOrderDetail(){
  const o = ADMIN_ORDERS.find(x => x.order_no === state.adminOrderNo) || ADMIN_ORDERS[0];
  const canRefund = ['WAIT_ACCEPT_SLOT', 'SCHEDULED', 'WAIT_ACCEPT'].indexOf(o.status) >= 0;
  const canMarkPaid = o.status === 'PENDING_PAY';
  let ops = '';
  if (canMarkPaid) ops += '<div class="btn small" onclick="adminAct(\'markPaid\')">确认已收款</div>';
  if (o.status === 'WAIT_ACCEPT_SLOT') ops += '<div class="btn small" onclick="adminAct(\'confirm\')">确认档期</div>';
  if (o.status === 'SCHEDULED') ops += '<div class="btn small" onclick="adminAct(\'start\')">开始服务</div>';
  if (o.status === 'SERVING') ops += '<div class="btn small" onclick="adminAct(\'finish\')">上传凭证并完成</div>';
  if (canRefund) ops += '<div class="btn small ghost" onclick="adminAct(\'refund\')">全额退款</div>';
  if (o.status === 'PENDING_PAY') ops += '<div class="btn small" onclick="adminAct(\'close\')">关闭订单</div>';
  const logs = o.logs.map(l => '<div class="log"><span class="log-t">' + l.from + ' → ' + l.to + '</span><span class="sub">' + l.actor + ' · ' + l.reason + '</span></div>').join('');
  return '<div class="page">' +
    '<div class="card"><div class="row"><span class="h2">' + o.title + '</span><span class="tag ' + tagClass(o.status) + '">' + (STATUS_TEXT[o.status] || o.status) + '</span></div>' +
      '<div class="row mt8"><span class="sub">单号</span><span>' + o.order_no + '</span></div>' +
      '<div class="row mt8"><span class="sub">手机（脱敏）</span><span>未采集</span></div>' +
      '<div class="row mt8"><span class="sub">时间</span><span>' + o.start_at + '</span></div>' +
      '<div class="row mt8"><span class="sub">金额</span><span class="price">¥' + fen2yuan(o.amount_fen) + '</span></div>' +
      (o.remark ? '<div class="row mt8"><span class="sub">备注</span><span class="remark">' + esc(o.remark) + '</span></div>' : '') +
      (o.proof_file_id ? '<div class="row mt8"><span class="sub">凭证</span><span style="color:#7FA0FF" onclick="toast(\'预览完成凭证（临时链接）\')">查看</span></div>' : '') +
    '</div>' +
    '<div class="card"><div class="h2">可执行操作</div><div class="ops">' + (ops || '<span class="sub">当前状态无可用操作</span>') + '</div>' +
      '<div class="sub mt16">「确认已收款」只是记账，不会动钱；点了它订单才会进入待确认档期。退款发起后订单先挂「退款中」，渠道确认退回后才变「已退款」。</div></div>' +
    '<div class="card"><div class="h2">状态流水</div>' + logs + '</div></div>';
}
function adminAct(action){
  const o = ADMIN_ORDERS.find(x => x.order_no === state.adminOrderNo);
  if (!o) return;
  const tips = {
    markPaid: ['确认已收到款', '确认已收到 ¥' + fen2yuan(o.amount_fen) + '？确认后订单进入待确认档期。'],
    confirm: ['请确认', '确认该订单的档期？'],
    start: ['请确认', '标记为已开始服务？'],
    finish: ['标记服务已完成', '确认后订单进入待验收，客户确认或 48 小时后自动完成。凭证会随订单留存。'],
    refund: ['请确认', '将发起全额退款，确认？'],
    close: ['请确认', '关闭该未确认订单？'],
  };
  const t = tips[action] || ['请确认', '确认执行？'];
  showConfirm(t[0], t[1], () => {
    const from = o.status;
    let to = o.status;
    if (action === 'markPaid' || action === 'confirm') to = 'WAIT_ACCEPT_SLOT';
    if (action === 'start') to = 'SERVING';
    if (action === 'finish') to = 'WAIT_ACCEPT';
    if (action === 'refund') to = 'REFUNDING';
    if (action === 'close') to = 'CLOSED';
    o.status = to;
    o.logs.push({ from: from, to: to, actor: 'ADMIN', reason: '管理端操作' });
    render();
    toast('已执行');
  });
}

function pageAdminSlots(){
  const list = state.adminSlots;
  const slotsHtml = list.length ? list.map(s => (
    '<div class="slot"><div class="col"><span>' + s.timeLabel + '</span><span class="sub">余 ' + s.remain + '/' + s.capacity + ' · ' + s.status + '</span></div>' +
      '<div class="btn small ' + (s.status === 'OPEN' ? 'ghost' : '') + '" onclick="toggleAdminSlot(\'' + s._id + '\')">' + (s.status === 'OPEN' ? '关闭' : '开放') + '</div></div>'
  )).join('') : '<div class="empty"><div class="empty-title">当天还没有档期</div><div class="empty-desc">用上面的表单增开一个</div></div>';
  return '<div class="page">' +
    '<div class="card"><div class="h2">增开档期</div>' +
      '<div class="form"><div class="input">' + state.slotsDate + '</div>' +
        '<input class="input" placeholder="开始 20:00"><input class="input" placeholder="结束 21:00"><input class="input" type="number" placeholder="可接单量 1"></div>' +
      '<div class="btn mt16" onclick="toast(\'已写入档期\')">写入档期</div></div>' +
    '<div class="card"><div class="row"><span class="h2">' + state.slotsDate + ' 的档期</span><span class="sub" onclick="toast(\'已刷新\')">刷新</span></div>' + slotsHtml + '</div></div>';
}
function toggleAdminSlot(id){
  const s = state.adminSlots.find(x => x._id === id);
  if (!s) return;
  s.status = s.status === 'OPEN' ? 'CLOSED' : 'OPEN';
  render();
}

function pageAdminFinance(){
  const pays = [
    { order_no: 'JR26121718451203', amountYuan: '49.00' },
    { order_no: 'JR26121718223309', amountYuan: '49.00' },
    { order_no: 'JR26121720115566', amountYuan: '49.00' },
    { order_no: 'JR26121619304521', amountYuan: '49.00' },
    { order_no: 'JR26121617552018', amountYuan: '49.00' },
  ];
  const refunds = [
    { refund_no: 'RFMXQV8TJ977580', status: 'SUCCESS', amountYuan: '49.00' },
    { refund_no: 'RFMXQV8TL848651', status: 'PROCESSING', amountYuan: '49.00' },
  ];
  const paysHtml = pays.map(p => '<div class="line"><span class="sub">' + p.order_no + '</span><span>¥' + p.amountYuan + '</span></div>').join('');
  const refundsHtml = refunds.map(r => '<div class="line"><span class="sub">' + r.refund_no + '</span><span>' + r.status + ' ¥' + r.amountYuan + '</span></div>').join('');
  return '<div class="page">' +
    '<div class="card"><div class="row"><span>日期</span><span>' + ymd(new Date()) + ' ›</span></div><div class="hr"></div>' +
      '<div class="row"><span class="sub">支付笔数 / 金额</span><span>5 笔 · ¥245.00</span></div>' +
      '<div class="row mt8"><span class="sub">已退款</span><span>1 笔 · ¥49.00</span></div>' +
      '<div class="row mt8"><span class="sub">退款在途 / 待人工</span><span>1 笔 · ¥49.00（不计入净收入）</span></div>' +
      '<div class="hr"></div>' +
      '<div class="row"><span class="sub">净收入</span><span class="price" style="font-size:22px">¥196.00</span></div></div>' +
    '<div class="card"><div class="h2">支付明细</div>' + paysHtml + '</div>' +
    '<div class="card"><div class="h2">退款明细</div>' + refundsHtml + '</div></div>';
}

function pageAdminSettings(){
  const s = state.adminSettings;
  const sw = (checked, k) => '<label class="wx-switch" onclick="event.stopPropagation()"><input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleSetting(\'' + k + '\', this.checked)"><span></span></label>';
  return '<div class="page">' +
    '<div class="card"><div class="row"><div class="col" style="padding-right:10px"><span class="h2">线下收款模式</span><span class="sub">开启后下单不拉起微信支付，由你在订单里确认收款</span></div>' + sw(s.offline, 'offline') + '</div></div>' +
    '<div class="card"><div class="row"><div class="col" style="padding-right:10px"><span class="h2">暂停接单</span><span class="sub">一键关闭下单入口，已支付订单照常履约</span></div>' + sw(s.booking_open, 'booking_open') + '</div></div>' +
    '<div class="card">' +
      '<div class="field"><span class="sub">提前预约上限（天）</span><input type="number" class="input" value="' + s.max_advance_days + '" onchange="state.adminSettings.max_advance_days=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">' + (s.offline ? '待确认收款超时关单（分钟）' : '待支付关单（分钟）') + '</span><input type="number" class="input" value="' + (s.offline ? s.offline_pay_timeout_min : s.pay_timeout_min) + '" onchange="state.adminSettings.' + (s.offline ? 'offline_pay_timeout_min' : 'pay_timeout_min') + '=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">待验收自动完成（小时）</span><input type="number" class="input" value="' + s.accept_hours + '" onchange="state.adminSettings.accept_hours=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">档期自动确认</span>' + sw(s.auto_confirm_slot, 'auto_confirm_slot') + '</div></div>' +
    '<div class="btn" onclick="toast(\'已生效\')">保存并立即生效</div>' +
    '<div class="note sub set-note">开关只在服务端生效，前端缓存 5 分钟；改完不必发版。拿到商户号后关掉线下收款即切回微信支付。</div></div>';
}
