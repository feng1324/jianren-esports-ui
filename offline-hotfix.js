/* ===== 线下微信转账版 UI 覆盖（在 app-part1~5 之后加载） ===== */
(function () {
  var hit = NAV.find(function (x) { return x.id === 'pay-result'; });
  if (hit) hit.label = '下单成功 · 微信转账';
  var hit2 = NAV.find(function (x) { return x.id === 'pay-result-paid'; });
  if (hit2) hit2.label = '收款确认成功';
  TITLES['pay-result'] = '线下微信转账';
  TITLES['pay-result-paid'] = '收款确认成功';
  state.adminSettings.offline_wechat_id = state.adminSettings.offline_wechat_id || 'jianren_service';
})();
function pageBooking(){
  const b = state.booking;
  const svc = curSvc();
  const date = DAYS[b.dayIdx].date;
  const endH = String(Number(b.time.slice(0,2)) + 1).padStart(2,'0') + ':00';
  const slotTime = b.time + ' - ' + endH;
  const disabled = !b.agreed || !b.ageChecked || b.paying;
  return '<div class="page">' +
    '<div class="card"><div class="row"><span class="h2">' + svc.title + '</span><span class="price">¥' + fen2yuan(svc.price_fen) + '</span></div>' +
      '<div class="sub mt8">' + date + ' ' + slotTime + ' · ' + svc.duration_min + ' 分钟</div></div>' +
    '<div class="card"><div class="h2">备注（选填）</div>' +
      '<textarea class="ta" id="remarkInput" maxlength="200" placeholder="例如：常玩哪张地图、想练什么位置" oninput="onRemark(this.value)">' + esc(b.remark) + '</textarea>' +
      '<div class="warn" id="bannedWarn">请勿填写账号、密码、微信、手机号等联系方式，服务不需要这些信息</div></div>' +
    '<div class="card"><div class="h2">金额</div>' +
      '<div class="row mt8"><span class="sub">服务费</span><span>¥' + fen2yuan(svc.price_fen) + '</span></div>' +
      '<div class="row mt8"><span class="sub">合计</span><span class="price">¥' + fen2yuan(svc.price_fen) + '</span></div></div>' +
    '<div class="card"><div class="h2">线下微信转账</div>' +
      '<div class="sub mt8">提交后在页面查看收款微信号并微信转账，备注订单号后 6 位；经营者在接单台确认收款后进入待确认档期。接单、开始服务、上传凭证、完成与验收都在小程序内完成。</div></div>' +
    '<div class="agree" onclick="toggleAgree()"><div class="cb ' + (b.agreed ? 'on' : '') + '" id="cbAgree">' + (b.agreed ? '✓' : '') + '</div>' +
      '<span class="sub">我已阅读并同意<span class="link" onclick="event.stopPropagation();go(\'agreement\',true)">《服务协议》与《退款规则》</span></span></div>' +
    '<div class="agree last" onclick="toggleAge()"><div class="cb ' + (b.ageChecked ? 'on' : '') + '" id="cbAge">' + (b.ageChecked ? '✓' : '') + '</div>' +
      '<span class="sub">我确认已满 18 周岁（本服务不向未成年人提供）</span></div>' +
  '</div>' +
  '<div class="footer" id="bookingFooter">' + priceBar('合计', fen2yuan(svc.price_fen), b.paying ? '处理中…' : '提交预约', disabled, 'submitBooking()') + '</div>';
}

function pagePayResult(paidVariant){
  const pr = state.payResult || { offline: true, orderNo: 'JR26121718451203', amount: '99.00' };
  if (paidVariant){
    return '<div class="page">' +
      '<div class="card pay-center"><div class="ico ok">✓</div><div class="h1 mt16">支付成功</div>' +
        '<div class="sub mt8">我已收到订单，会尽快确认档期</div></div>' +
      '<div class="card"><div class="row"><span class="sub">订单号</span><span>' + pr.orderNo + ' <span class="sub">复制</span></span></div>' +
        '<div class="row mt8"><span class="sub">金额</span><span>¥' + pr.amount + '</span></div></div>' +
      '<div class="pay-btns"><div class="btn ghost" onclick="switchTab(\'mine\')">查看订单</div><div class="btn" onclick="switchTab(\'home\')">再约一场</div></div></div>';
  }
  if (pr.offline){
    const wxid = state.adminSettings.offline_wechat_id || '';
    return '<div class="page">' +
      '<div class="card pay-center"><div class="ico wait">·</div><div class="h1 mt16">预约已提交</div>' +
        '<div class="sub mt8">请按下方说明微信转账，转账后由我在小程序内确认收款</div>' +
        '<div class="mt24 sub">线下微信转账 · 经营者确认收款后进入待确认档期</div></div>' +
      '<div class="card"><div class="h2">转账说明</div>' +
        '<div class="row mt16"><span class="sub">转账金额</span><span class="price">¥' + pr.amount + '</span></div>' +
        '<div class="row mt8"><span class="sub">收款微信号</span><span class="link" style="color:#C9FF5A;font-weight:700" onclick="toast(\'已复制收款微信号（演示）\')">' + (wxid ? wxid + ' 复制' : '请联系经营者获取') + '</span></div>' +
        '<div class="row mt8"><span class="sub">转账备注</span><span>订单号后 6 位</span></div>' +
        '<div class="hr"></div>' +
        '<div class="li">1. 添加或联系经营者微信，按上方金额转账</div>' +
        '<div class="li">2. 转账备注填写订单号后 6 位，并复制订单号发给经营者核对</div>' +
        '<div class="li">3. 经营者在接单台点「确认已收款」后进入待确认档期</div>' +
        '<div class="li">4. 确认档期、开始服务、上传完成凭证、验收都在小程序内完成</div>' +
        '<div class="sub mt16">请仅向小程序内展示的经营者微信转账，勿向陌生人付款；超时未确认收款订单会自动关闭。</div></div>' +
      '<div class="card"><div class="row"><span class="sub">订单号</span><span onclick="toast(\'已复制订单号（演示）\')">' + pr.orderNo + ' <span class="sub">复制</span></span></div>' +
        '<div class="row mt8"><span class="sub">金额</span><span>¥' + pr.amount + '</span></div></div>' +
      '<div class="pay-btns"><div class="btn ghost" onclick="switchTab(\'mine\')">查看订单</div><div class="btn" onclick="switchTab(\'home\')">再约一场</div></div></div>';
  }
  return '<div class="page">' +
    '<div class="card pay-center"><div class="ico wait">·</div><div class="h1 mt16">等待支付结果</div>' +
      '<div class="sub mt8">若已扣款，请稍等，页面会自动刷新</div>' +
      '<div class="mt24 sub">支付完成后我会在 24 小时内确认档期</div>' +
      '<div class="btn ghost mt24" onclick="toast(\'向微信重新核对：尚未支付（演示）\')">还没收到结果？重新查询</div></div>' +
    '<div class="card"><div class="row"><span class="sub">订单号</span><span>' + pr.orderNo + '</span></div>' +
      '<div class="row mt8"><span class="sub">金额</span><span>¥' + pr.amount + '</span></div></div></div>';
}

function pageDetail(){
  const o = ORDERS.find(x => x.order_no === state.orderNo) || ORDERS[0];
  const canCancel = o.status === 'SCHEDULED' || o.status === 'WAIT_ACCEPT_SLOT';
  let extra = '';
  if (o.status === 'PENDING_PAY') extra = '<div class="card"><span class="sub">待微信转账，超时自动关闭</span>' +
    '<div class="sub mt8">请用微信线下转账给经营者，备注订单号后 6 位；经营者确认收款后进入待确认档期。</div>' +
    '<div class="row mt8"><span class="sub">收款微信号</span><span class="link" style="color:#C9FF5A;font-weight:700" onclick="toast(\'已复制收款微信号（演示）\')">' + (state.adminSettings.offline_wechat_id || '请联系经营者获取') + ' 复制</span></div>' +
    '<div class="row mt8"><span class="sub">倒计时</span><span class="cd" id="cdText">14:32</span></div></div>';
  if (o.status === 'WAIT_ACCEPT_SLOT') extra = '<div class="card"><span class="sub">我已收到订单，会在这个时段前确认。你也可以主动确认档期。</span></div>';
  if (o.status === 'SERVING') extra = '<div class="card"><span class="sub">服务进行中。完成后由经营者上传完成凭证，你会在「待验收」里确认。</span></div>';
  if (o.status === 'WAIT_ACCEPT') extra = '<div class="card"><span class="sub">确认服务已完成，或直接申请退款。48 小时未操作将自动完成。</span></div>';
  if (o.status === 'REFUNDING') extra = '<div class="card"><span class="sub">退款处理中，线下微信转账订单由经营者微信原路退回，确认后状态会变为「已退款」。</span></div>';
  let actions = '';
  if (o.status === 'PENDING_PAY') actions += '<div class="btn" onclick="state.payResult={offline:true,orderNo:\'' + o.order_no + '\',amount:fen2yuan(o.amount_fen)};go(\'pay-result\',true)">查看转账说明</div>';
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

function pageAgreement(){
  return '<div class="page">' +
    '<div class="card"><div class="h2">服务协议</div>' +
      '<div class="p">一、服务内容：本小程序提供《三角洲行动》3×3 安全箱任务（33）与跑刀摸金的组队跟车预约服务。33 任务由服务提供者同局协助推进任务路线、收集者与命运契约；跑刀由服务提供者同局带跑低配进图、保险箱点位与撤离掩护。服务过程中由用户本人操作游戏账号，服务提供者不代登录、不代操作账号。</div>' +
      '<div class="p">二、账号安全：本服务不需要、也不接受用户的账号、密码、验证码。任何索要上述信息的行为均非本服务，请立即终止并举报。</div>' +
      '<div class="p">三、预约与收款：本小程序采用线下微信转账收款，不拉起微信支付。用户选择时段提交预约后，按页面展示的收款微信号转账并备注订单号后 6 位；经营者在接单台确认收款后，服务提供者在 24 小时内确认档期，未确认的订单全额退回。</div>' +
      '<div class="p">四、取消与退款：开始时间 2 小时以上取消全额退回；2 小时以内取消需联系客服协商。服务未履约的，按线下微信转账原路全额退回。</div>' +
      '<div class="p">五、履约与验收：接单、确认档期、开始服务、上传完成凭证、完成与验收均在本小程序内进行。服务完成后用户应在 48 小时内确认完成；逾期未操作的，系统自动确认完成。</div>' +
      '<div class="p">六、未成年人：本服务不向未满 18 周岁的用户提供，下单前需完成年龄确认。</div></div>' +
    '<div class="card"><div class="h2">退款规则</div>' +
      '<div class="p">1. 经营者确认收款后 24 小时内未确认档期：全额退款。</div>' +
      '<div class="p">2. 开始前 2 小时以上取消：全额退款。</div>' +
      '<div class="p">3. 已开始服务后申请退款：由双方协商，协商不成按未履约部分退款。</div>' +
      '<div class="p">4. 线下微信转账订单由经营者通过微信原路退回，通常 1—3 个工作日到账；请保留转账凭证。</div></div></div>';
}

/* ================= 接单台页面 ================= */

function pageAdminSettings(){
  const s = state.adminSettings;
  const sw = (checked, k) => '<label class="wx-switch" onclick="event.stopPropagation()"><input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleSetting(\'' + k + '\', this.checked)"><span></span></label>';
  return '<div class="page">' +
    '<div class="card"><div class="row"><div class="col" style="padding-right:10px"><span class="h2">线下微信转账模式</span><span class="sub">开启后客户下单后按页面微信号转账，不拉起微信支付；你确认到账后进入待确认档期</span></div>' + sw(s.offline, 'offline') + '</div>' +
      (s.offline ? '<div class="field"><span class="sub">收款微信号（展示给下单客户）</span><input type="text" class="input" maxlength="40" value="' + String(s.offline_wechat_id || '').replace(/"/g, '&quot;') + '" onchange="state.adminSettings.offline_wechat_id=this.value"></div>' : '') + '</div>' +
    '<div class="card"><div class="row"><div class="col" style="padding-right:10px"><span class="h2">暂停接单</span><span class="sub">一键关闭下单入口，已支付订单照常履约</span></div>' + sw(s.booking_open, 'booking_open') + '</div></div>' +
    '<div class="card">' +
      '<div class="field"><span class="sub">提前预约上限（天）</span><input type="number" class="input" value="' + s.max_advance_days + '" onchange="state.adminSettings.max_advance_days=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">' + (s.offline ? '待确认收款超时关单（分钟）' : '待支付关单（分钟）') + '</span><input type="number" class="input" value="' + (s.offline ? s.offline_pay_timeout_min : s.pay_timeout_min) + '" onchange="state.adminSettings.' + (s.offline ? 'offline_pay_timeout_min' : 'pay_timeout_min') + '=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">待验收自动完成（小时）</span><input type="number" class="input" value="' + s.accept_hours + '" onchange="state.adminSettings.accept_hours=Number(this.value||0)"></div>' +
      '<div class="field"><span class="sub">档期自动确认</span>' + sw(s.auto_confirm_slot, 'auto_confirm_slot') + '</div></div>' +
    '<div class="btn" onclick="toast(\'已生效\')">保存并立即生效</div>' +
    '<div class="note sub set-note">开关只在服务端生效，前端缓存 5 分钟；改完不必发版。当前默认线下微信转账；收款微信号修改后客户刷新订单即可看到。</div></div>';
}
