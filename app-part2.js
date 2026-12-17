let modalCb = null;
function showConfirm(title, content, cb){
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalContent').textContent = content;
  modalCb = cb;
  document.getElementById('modalMask').classList.add('show');
}
function closeModal(){ document.getElementById('modalMask').classList.remove('show'); modalCb = null; }
function confirmModal(){
  const cb = modalCb;
  closeModal();
  if (cb) cb();
}

/* ================= 插槽选择器 ================= */
function slotPickerHtml(dayIdx, selectedId, prefix){
  const slots = slotsOfDay(dayIdx);
  const daysHtml = DAYS.map((d, i) => (
    '<div class="sp-day ' + (i === dayIdx ? 'on' : '') + '" onclick="pickDay(\'' + prefix + '\',' + i + ')">' +
      '<span class="sp-day-label">' + d.label + '</span><span class="sp-day-date">' + d.short + '</span></div>'
  )).join('');
  const slotsHtml = slots.length ? slots.map(s => {
    const off = s.remain <= 0 || s.status !== 'OPEN';
    const cls = 'sp-slot ' + (off ? 'off' : '') + ' ' + (s._id === selectedId ? 'sel' : '');
    const tap = off ? '' : ' onclick="pickSlot(\'' + prefix + '\',\'' + s._id + '\')"';
    return '<div class="' + cls + '"' + tap + '><span class="sp-time">' + s.timeLabel + '</span>' +
      '<span class="sp-left">' + (off ? '已满' : '余 ' + s.remain) + '</span></div>';
  }).join('') : '<div class="sp-none">当天没有排期，看看别的日期</div>';
  return '<div class="sp-days">' + daysHtml + '</div><div class="sp-slots">' + slotsHtml + '</div>';
}
function pickDay(prefix, idx){
  if (prefix === 'home'){ state.homeDay = idx; state.homeSlot = null; }
  else { state.serviceDay = idx; state.serviceSlot = null; }
  render();
}
function pickSlot(prefix, slotId){
  if (prefix === 'home'){
    state.homeSlot = slotId;
    state.booking = Object.assign({}, state.booking, { dayIdx: state.homeDay, time: slotId.split('_')[1].replace(/(\d{2})(\d{2})/, '$1:$2'), remark: '', agreed: false, ageChecked: false, paying: false });
    go('booking', true);
    return;
  }
  state.serviceSlot = slotId;
  render();
}

/* ================= 页面模板 ================= */
function openService(id){
  state.serviceId = id;
  state.serviceSlot = null;
  state.serviceDay = 0;
  go('service', true);
}
function pageHome(){
  const cards = SERVICES.map(s =>
    '<div class="card svc-card" onclick="openService(\'' + s._id + '\')" style="cursor:pointer">' +
      '<div class="row"><span class="h2">' + s.title + '</span><span style="display:flex;align-items:center"><span class="price">¥' + fen2yuan(s.price_fen) + '<span class="price-unit">/场</span></span><span class="svc-arrow">›</span></span></div>' +
      '<div class="sub mt8">' + s.duration_min + ' 分钟 · 下单后由我确认档期</div>' +
      '<div class="tags mt16">' + s.includes.map(x => '<span class="tag">' + x + '</span>').join('') + '</div></div>'
  ).join('');
  return '<div class="page">' +
    '<div class="hero">' +
      '<div class="hero-kicker"><i></i>DELTA FORCE · 33 / 跑刀</div>' +
      '<div class="hero-title">33 任务<span class="dot">·</span><span class="grad">跑刀摸金</span></div>' +
      '<div class="sub mt8">3×3 安全箱任务跟车 · 跑刀低配进图摸金</div>' +
      '<div class="hero-pills"><span>任务跟车</span><span>组队带跑</span><span>不碰账号</span></div>' +
    '</div>' +
    cards +
    '<div class="card"><div class="row"><span class="h2">可约时段</span><span class="sub">未来 7 天 · 快捷预约 33 任务</span></div>' +
      slotPickerHtml(state.homeDay, state.homeSlot, 'home') + '</div>' +
    '<div class="notebox"><span class="sub">本服务提供 33 任务与跑刀摸金的组队跟车指导，不代登录、不代操作账号，不需要你的密码。</span></div>' +
  '</div>';
}

function pageService(){
  const selected = state.serviceSlot;
  const disabled = !selected;
  const svc = curSvc();
  return '<div class="page">' +
    '<div class="card"><div class="row"><span class="h1">' + svc.title + '</span><span class="tag">口碑推荐</span></div>' +
      '<div class="price mt16">¥' + fen2yuan(svc.price_fen) + '<span class="price-unit">/场 · ' + svc.duration_min + ' 分钟</span></div>' +
      '<div class="hr"></div><div class="h2">包含</div>' +
      svc.includes.map(x => '<div class="li">· ' + x + '</div>').join('') +
      '<div class="h2 mt24">不包含</div>' +
      svc.excludes.map(x => '<div class="li">· ' + x + '</div>').join('') + '</div>' +
    '<div class="card"><div class="h2">规则</div>' +
      '<div class="li mt8">· 支付后 15 分钟内未支付订单自动关闭</div>' +
      '<div class="li">· 支付后由我在 24 小时内确认档期，未确认自动全额退款</div>' +
      '<div class="li">· 开始前 2 小时以上取消全额退款</div>' +
      '<div class="li">· 完成后 48 小时内未验收自动完成</div></div>' +
    '<div class="card"><div class="h2">选择时段</div>' + slotPickerHtml(state.serviceDay, selected, 'service') + '</div>' +
  '</div>' +
  '<div class="footer">' + priceBar('', fen2yuan(svc.price_fen), disabled ? '先选时段' : '去下单', disabled, disabled ? '' : 'serviceNext()') + '</div>';
}
function priceBar(label, yuan, btnText, disabled, onTap){
  return '<div class="pb"><div class="col"><span class="sub">' + (label || '') + '</span>' +
    '<span class="pb-price">¥' + yuan + '<span class="pb-unit">/场</span></span></div>' +
    '<div class="pb-btn ' + (disabled ? 'disabled' : '') + '"' + (disabled ? '' : ' onclick="' + onTap + '"') + '>' + btnText + '</div></div>';
}
function serviceNext(){
  if (!state.serviceSlot) return;
  state.booking = Object.assign({}, state.booking, {
    dayIdx: state.serviceDay, time: state.serviceSlot.split('_')[1].replace(/(\d{2})(\d{2})/, '$1:$2'),
    remark: '', agreed: false, ageChecked: false, paying: false,
  });
  go('booking', true);
}

const BANNED = ['密码', '验证码', '账号', '帐号', '微信', 'qq', 'QQ', '手机号', '电话', '代练', '代打', '上分'];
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
    '<div class="agree" onclick="toggleAgree()"><div class="cb ' + (b.agreed ? 'on' : '') + '" id="cbAgree">' + (b.agreed ? '✓' : '') + '</div>' +
      '<span class="sub">我已阅读并同意<span class="link" onclick="event.stopPropagation();go(\'agreement\',true)">《服务协议》与《退款规则》</span></span></div>' +
    '<div class="agree last" onclick="toggleAge()"><div class="cb ' + (b.ageChecked ? 'on' : '') + '" id="cbAge">' + (b.ageChecked ? '✓' : '') + '</div>' +
      '<span class="sub">我确认已满 18 周岁（本服务不向未成年人提供）</span></div>' +
  '</div>' +
  '<div class="footer" id="bookingFooter">' + priceBar('合计', fen2yuan(svc.price_fen), b.paying ? '处理中…' : '立即支付', disabled, 'submitBooking()') + '</div>';
}
function onRemark(v){
  state.booking.remark = v;
  const hit = BANNED.some(w => v.indexOf(w) >= 0);
  const w = document.getElementById('bannedWarn');
  if (w) w.style.display = hit ? 'block' : 'none';
}
function toggleAgree(){
  state.booking.agreed = !state.booking.agreed;
  updateBookingUI();
}
function toggleAge(){
  state.booking.ageChecked = !state.booking.ageChecked;
  updateBookingUI();
}
function updateBookingUI(){
  const b = state.booking;
  const a = document.getElementById('cbAgree'), g = document.getElementById('cbAge');
  if (a){ a.classList.toggle('on', b.agreed); a.textContent = b.agreed ? '✓' : ''; }
  if (g){ g.classList.toggle('on', b.ageChecked); g.textContent = b.ageChecked ? '✓' : ''; }
  const foot = document.getElementById('bookingFooter');
  if (foot){
    const disabled = !b.agreed || !b.ageChecked || b.paying;
    foot.innerHTML = priceBar('合计', fen2yuan(curSvc().price_fen), b.paying ? '处理中…' : '立即支付', disabled, 'submitBooking()');
    if (disabled) foot.querySelector('.pb-btn').removeAttribute('onclick');
  }
}
function submitBooking(){
  const b = state.booking;
  if (!b.agreed || !b.ageChecked || b.paying) return;
  const hit = BANNED.some(w => (b.remark || '').indexOf(w) >= 0);
  if (hit){ toast('备注里有联系方式，请删掉后再提交'); return; }
  b.paying = true;
  updateBookingUI();
  setTimeout(() => {
    b.paying = false;
    state.payResult = { offline: true, orderNo: 'JR' + ymd(new Date()).replace(/-/g,'').slice(2) + String(Math.floor(100000 + Math.random()*899999)), amount: fen2yuan(curSvc().price_fen) };
    state.booking.remark = '';
    state.booking.agreed = false;
    state.booking.ageChecked = false;
    openPage('pay-result', true);
  }, 700);
}

function pagePayResult(paidVariant){
  const pr = state.payResult || { offline: true, orderNo: 'JR26121718451203', amount: '49.00' };
  if (paidVariant){
    return '<div class="page">' +
      '<div class="card pay-center"><div class="ico ok">✓</div><div class="h1 mt16">支付成功</div>' +
        '<div class="sub mt8">我已收到订单，会尽快确认档期</div></div>' +
      '<div class="card"><div class="row"><span class="sub">订单号</span><span>' + pr.orderNo + ' <span class="sub">复制</span></span></div>' +
        '<div class="row mt8"><span class="sub">金额</span><span>¥' + pr.amount + '</span></div></div>' +
      '<div class="pay-btns"><div class="btn ghost" onclick="switchTab(\'mine\')">查看订单</div><div class="btn" onclick="switchTab(\'home\')">再约一场</div></div></div>';
  }
  if (pr.offline){
    return '<div class="page">' +
      '<div class="card pay-center"><div class="ico wait">·</div><div class="h1 mt16">预约已提交</div>' +
        '<div class="sub mt8">经营者会尽快与你确认档期</div>' +
        '<div class="mt24 sub">本单无需在小程序内支付</div></div>' +
      '<div class="card"><div class="row"><span class="sub">订单号</span><span>' + pr.orderNo + ' <span class="sub">复制</span></span></div>' +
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

