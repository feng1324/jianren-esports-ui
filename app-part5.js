function toggleSetting(k, v){
  state.adminSettings[k] = v;
  render();
}

/* ================= 渲染入口 ================= */
function render(){
  renderSidebar();
  const isTab = state.page === 'home' || state.page === 'mine';
  document.getElementById('tabbar').classList.toggle('hide', !isTab);
  document.getElementById('tabHome').classList.toggle('on', state.page === 'home');
  document.getElementById('tabMine').classList.toggle('on', state.page === 'mine');
  const back = document.getElementById('navBack');
  back.classList.toggle('hide', isTab);
  let titleKey = state.page === 'pay-result-paid' ? 'pay-result' : state.page;
  document.getElementById('navTitle').textContent = TITLES[titleKey] || '疾刃电竞';
  let html = '';
  switch (state.page){
    case 'home': html = pageHome(); break;
    case 'service': html = pageService(); break;
    case 'booking': html = pageBooking(); break;
    case 'pay-result': html = pagePayResult(false); break;
    case 'pay-result-paid': html = pagePayResult(true); break;
    case 'mine': html = pageMine(); break;
    case 'orders': html = pageOrders(); break;
    case 'detail': html = pageDetail(); break;
    case 'review': html = pageReview(); break;
    case 'agreement': html = pageAgreement(); break;
    case 'admin-dashboard': html = pageAdminDashboard(); break;
    case 'admin-orders': html = pageAdminOrders(); break;
    case 'admin-order-detail': html = pageAdminOrderDetail(); break;
    case 'admin-slots': html = pageAdminSlots(); break;
    case 'admin-finance': html = pageAdminFinance(); break;
    case 'admin-settings': html = pageAdminSettings(); break;
    default: html = pageHome();
  }
  document.getElementById('screen').innerHTML = html;
  if (state.page === 'booking') onRemark(state.booking.remark || '');
  if (state.page === 'detail' && (ORDERS.find(x => x.order_no === state.orderNo) || {}).status === 'PENDING_PAY') startCountdown();
}
let cdTimer = null;
function startCountdown(){
  clearInterval(cdTimer);
  let left = 14 * 60 + 32;
  cdTimer = setInterval(() => {
    const el = document.getElementById('cdText');
    if (!el || state.page !== 'detail'){ clearInterval(cdTimer); return; }
    left = Math.max(0, left - 1);
    el.textContent = pad(Math.floor(left / 60)) + ':' + pad(left % 60);
  }, 1000);
}

state.booking = Object.assign({}, state.booking, { dayIdx: 1, time: '20:00' });
render();
