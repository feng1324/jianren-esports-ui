function pageMine(){
  return '<div class="page">' +
    '<div class="card"><div class="row"><span class="h1">我的</span><span class="tag">PLAYER</span></div><div class="sub mt8">所有订单只与当前微信号绑定，换号看不到</div></div>' +
    '<div class="card">' +
      '<div class="cell" onclick="go(\'orders\',true)"><span>全部订单</span><span class="sub">›</span></div><div class="hr"></div>' +
      '<div class="cell" onclick="state.orderTab=\'WAIT_ACCEPT_SLOT\';go(\'orders\',true)"><span>待确认档期</span><span class="sub">›</span></div>' +
      '<div class="cell" onclick="state.orderTab=\'WAIT_ACCEPT\';go(\'orders\',true)"><span>待验收</span><span class="sub">›</span></div></div>' +
    '<div class="card">' +
      '<div class="cell" onclick="go(\'agreement\',true)"><span>服务协议</span><span class="sub">›</span></div>' +
      '<div class="cell" onclick="toast(\'请在小程序内留言，我会在 24 小时内回复。为保护双方，不通过微信私下交易。\', 2200)"><span>联系客服</span><span class="sub">›</span></div>' +
      '<div class="cell" onclick="toast(\'只收集完成服务必需的信息：微信标识、预约时段、备注与完成凭证。\', 2200)"><span>隐私说明</span><span class="sub">›</span></div></div>' +
    '<div class="ver"><span class="sub">版本 1.0.0</span></div></div>';
}

function pageOrders(){
  const tabs = [ { label: '全部', value: '' }, { label: '待确认', value: 'WAIT_ACCEPT_SLOT' }, { label: '已排期', value: 'SCHEDULED' }, { label: '待验收', value: 'WAIT_ACCEPT' }, { label: '已完成', value: 'DONE' } ];
  const list = ORDERS.filter(o => !state.orderTab || o.status === state.orderTab);
  const tabsHtml = tabs.map(t => '<div class="tab ' + (state.orderTab === t.value ? 'on' : '') + '" onclick="state.orderTab=\'' + t.value + '\';render()">' + t.label + '</div>').join('');
  const listHtml = list.length ? list.map(o => (
    '<div class="oc" onclick="state.orderNo=\'' + o.order_no + '\';go(\'detail\',true)">' +
      '<div class="oc-top"><span class="oc-title">' + o.title + '</span><span class="tag ' + tagClass(o.status) + '">' + (STATUS_TEXT[o.status] || o.status) + '</span></div>' +
      '<div class="oc-mid sub">' + o.start_at + '</div>' +
      '<div class="oc-bottom"><span class="oc-no sub">单号 ' + o.order_no + '</span><span class="price">¥' + fen2yuan(o.amount_fen) + '</span></div></div>'
  )).join('') + '<div class="more sub">加载更多</div>'
  : '<div class="empty"><div class="empty-title">还没有订单</div><div class="empty-desc">选一个时段，我准时上线</div><div class="empty-btn" onclick="switchTab(\'home\')">去预约</div></div>';
  return '<div class="page"><div class="tabs">' + tabsHtml + '</div>' + listHtml + '</div>';
}

function pageDetail(){
  const o = ORDERS.find(x => x.order_no === state.orderNo) || ORDERS[0];
  const canCancel = o.status === 'SCHEDULED' || o.status === 'WAIT_ACCEPT_SLOT';
  let extra = '';
  if (o.status === 'PENDING_PAY') extra = '<div class="card"><div class="row"><span class="sub">待确认收款，超时自动关闭</span><span class="cd" id="cdText">14:32</span></div></div>';
  if (o.status === 'WAIT_ACCEPT_SLOT') extra = '<div class="card"><span class="sub">我已收到订单，会在这个时段前确认。你也可以主动确认档期。</span></div>';
  if (o.status === 'SERVING') extra = '<div class="card"><span class="sub">服务进行中。完成后由经营者上传完成凭证，你会在「待验收」里确认。</span></div>';
  if (o.status === 'WAIT_ACCEPT') extra = '<div class="card"><span class="sub">确认服务已完成，或直接申请退款。48 小时未操作将自动完成。</span></div>';
  if (o.status === 'REFUNDING') extra = '<div class="card"><span class="sub">退款处理中，款项原路退回后状态会变为「已退款」。</span></div>';
  let actions = '';
  if (o.status === 'PENDING_PAY') actions += '<div class="btn" onclick="toast(\'请等待经营者确认收款，或到订单页查看\')">继续支付</div>';
  if (o.status === 'WAIT_ACCEPT_SLOT') actions += '<div class="btn" onclick="confirmSlot()">确认档期</div>';
  if (o.status === 'WAIT_ACCEPT') actions += '<div class="btn" onclick="acceptOrder()">确认完成</div>';
  if (canCancel) actions += '<div class="btn ghost" onclick="cancelOrder()">取消并退款</div>';
  if (o.status === 'DONE') actions += '<div class="btn ghost" onclick="go(\'review\',true)">去评价</div>';
  return '<div class="page">' +
    '<div class="card"><div class="row"><span class="h1">' + o.title + '</span><span class="tag ' + tagClass(o.status) + '">' + (STATUS_TEXT[o.status] || o.status) + '</span></div>' +
      '<div class="sub mt8">单号 ' + o.order_no + '</div><div class="hr"></div>' +
      '<div class="row"><span class="sub">预约时间</span><span>' + o.start_at + '</span></div>' +
      '<div class="row mt8"><span class="sub">时长</span><span>' + ((SERVICES.find(s => s.title === o.title) || SERVICES[0]).duration_min) + ' 分钟</span></div>' +
      '<div class="row mt8"><span class="sub">金额</span><span class="price">¥' + fen2yuan(o.amount_fen) + '</span></div>' +
      (o.remark ? '<div class="row mt8"><span class="sub">备注</span><span class="remark">' + esc(o.remark) + '</span></div>' : '') +
    '</div>' + extra + '<div class="actions">' + (actions || '<div class="sub" style="text-align:center;padding:14px 0">该订单已结束</div>') + '</div></div>';
}
function confirmSlot(){
  const o = ORDERS.find(x => x.order_no === state.orderNo);
  if (!o) return;
  showConfirm('确认档期', '确认预约时段 ' + o.start_at + '？', () => {
    o.status = 'SCHEDULED'; render(); toast('已确认档期');
  });
}
function acceptOrder(){
  const o = ORDERS.find(x => x.order_no === state.orderNo);
  if (!o) return;
  showConfirm('确认完成', '确认服务已完成？确认后订单将变为已完成。', () => {
    o.status = 'DONE'; render(); toast('已完成');
  });
}
function cancelOrder(){
  const o = ORDERS.find(x => x.order_no === state.orderNo);
  if (!o) return;
  showConfirm('取消订单', '开始前 2 小时以上可全额退款，确认取消？', () => {
    o.status = 'REFUNDING'; render(); toast('已提交退款');
  });
}

function pageReview(){
  const r = state.review;
  const starsHtml = [1,2,3,4,5].map(n => '<span class="star ' + (r.stars >= n ? 'on' : '') + '" onclick="state.review.stars=' + n + ';render()">★</span>').join('');
  const tags = ['准时上线', '配合默契', '讲解清楚', '态度好'];
  const tagsHtml = tags.map(t => {
    const picked = r.picked.indexOf(t) >= 0;
    return '<span class="tag ' + (picked ? '' : 'gray') + '" onclick="toggleReviewTag(\'' + t + '\')">' + t + '</span>';
  }).join('');
  return '<div class="page">' +
    '<div class="card"><div class="h2">这次服务怎么样</div><div class="stars">' + starsHtml + '</div><div class="stars-tags mt16">' + tagsHtml + '</div></div>' +
    '<div class="card"><textarea class="ta review-ta" maxlength="200" placeholder="说点什么（选填，会做内容安全检测）" oninput="state.review.content=this.value">' + esc(r.content) + '</textarea></div>' +
  '</div><div class="footer"><div class="btn" onclick="submitReview()">提交评价</div></div>';
}
function toggleReviewTag(t){
  const i = state.review.picked.indexOf(t);
  if (i >= 0) state.review.picked.splice(i, 1); else state.review.picked.push(t);
  render();
}
function submitReview(){ toast('已提交'); }

function pageAgreement(){
  return '<div class="page">' +
    '<div class="card"><div class="h2">服务协议</div>' +
      '<div class="p">一、服务内容：本小程序提供《三角洲行动》3×3 安全箱任务（33）与跑刀摸金的组队跟车预约服务。33 任务由服务提供者同局协助推进任务路线、收集者与命运契约；跑刀由服务提供者同局带跑低配进图、保险箱点位与撤离掩护。服务过程中由用户本人操作游戏账号，服务提供者不代登录、不代操作账号。</div>' +
      '<div class="p">二、账号安全：本服务不需要、也不接受用户的账号、密码、验证码。任何索要上述信息的行为均非本服务，请立即终止并举报。</div>' +
      '<div class="p">三、预约与支付：用户选择时段并支付后，服务提供者在 24 小时内确认档期；未确认的订单自动全额退款。</div>' +
      '<div class="p">四、取消与退款：开始时间 2 小时以上取消全额退款；2 小时以内取消需联系客服协商。服务未履约的，按原路全额退款。</div>' +
      '<div class="p">五、验收：服务完成后用户应在 48 小时内确认完成；逾期未操作的，系统自动确认完成。</div>' +
      '<div class="p">六、未成年人：本服务不向未满 18 周岁的用户提供，下单前需完成年龄确认。</div></div>' +
    '<div class="card"><div class="h2">退款规则</div>' +
      '<div class="p">1. 支付后 24 小时内未确认档期：全额退款。</div>' +
      '<div class="p">2. 开始前 2 小时以上取消：全额退款。</div>' +
      '<div class="p">3. 已开始服务后申请退款：由双方协商，协商不成按未履约部分退款。</div>' +
      '<div class="p">4. 退款原路返回，通常 1—3 个工作日到账。</div></div></div>';
}

/* ================= 接单台页面 ================= */
function pageAdminDashboard(){
  const kpi = { todayOrders: 5, payRate: 82, refundRate: 8, aovYuan: '49.00', inflightYuan: '98.00' };
  return '<div class="page">' +
    '<div class="grid">' +
      '<div class="kpi hot"><span class="kpi-v">' + kpi.todayOrders + '</span><span class="kpi-l">今日单量</span></div>' +
      '<div class="kpi"><span class="kpi-v">' + kpi.payRate + '%</span><span class="kpi-l">完单率</span></div>' +
      '<div class="kpi"><span class="kpi-v">' + kpi.refundRate + '%</span><span class="kpi-l">退款率</span></div>' +
      '<div class="kpi"><span class="kpi-v">¥' + kpi.aovYuan + '</span><span class="kpi-l">客单价</span></div>' +
      '<div class="kpi wide"><span class="kpi-v">¥' + kpi.inflightYuan + '</span><span class="kpi-l">在途金额（未完成订单）</span></div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="dash-cell" onclick="go(\'admin-orders\',true)"><span>订单管理</span><span class="sub">›</span></div>' +
      '<div class="dash-cell" onclick="go(\'admin-slots\',true)"><span>档期设置</span><span class="sub">›</span></div>' +
      '<div class="dash-cell" onclick="go(\'admin-finance\',true)"><span>流水与对账</span><span class="sub">›</span></div>' +
      '<div class="dash-cell" onclick="go(\'admin-settings\',true)"><span>参数与开关</span><span class="sub">›</span></div>' +
    '</div>' +
    '<div class="note sub dash-note">只展示五个数，口径写死：今日单量=今日创建订单数；完单率=完成÷已支付；退款率=退款÷已支付；客单价=支付金额÷支付订单数；在途=未完成订单金额合计。</div></div>';
}

