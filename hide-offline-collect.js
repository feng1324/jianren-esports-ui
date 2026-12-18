/* ===== 客户侧隐藏线下收款（在 offline-hotfix.js 之后加载） ===== */
(function () {
  var R = [
    ['待确认收款', '待确认'],
    ['订单金额', '金额'],
    ['支付后 15 分钟内未支付订单自动关闭', '提交预约后请等待经营者确认'],
    ['支付后由我在 24 小时内确认档期，未确认自动全额退款', '经营者确认后 24 小时内确认档期，未确认自动全额退款'],
    ['三、预约与收款：本小程序下单时不拉起微信支付。用户选择时段提交预约后，由经营者在接单台确认订单；确认后服务提供者在 24 小时内确认档期，未确认的订单全额退回。', '三、预约与确认：用户选择时段提交预约后，由经营者在接单台确认订单；确认后服务提供者在 24 小时内确认档期，未确认的订单自动关闭并全额退款。'],
    ['四、取消与退款：开始时间 2 小时以上取消全额退回；2 小时以内取消需联系客服协商。服务未履约的，按原支付路径全额退回。', '四、取消与退款：开始时间 2 小时以上取消全额退回；2 小时以内取消需联系客服协商。服务未履约的，全额退回。'],
    ['经营者确认收款后 24 小时内未确认档期：全额退款。', '经营者确认订单后 24 小时内未确认档期：全额退款。'],
    ['线下收款订单由经营者原路退回，通常 1—3 个工作日到账；请保留付款凭证。', '退款由经营者按原路退回，通常 1—3 个工作日到账；请保留相关凭证。'],
    ['等待支付结果', '正在确认订单状态'],
    ['若已扣款，请稍等，页面会自动刷新', '请稍候，页面会自动刷新'],
    ['支付完成后我会在 24 小时内确认档期', '经营者确认后会在 24 小时内确认档期'],
    ['还没收到结果？重新查询', '刷新状态'],
    ['向微信重新核对：尚未支付（演示）', '暂无最新状态，请稍后再试（演示）']
  ];
  function fix(html) {
    if (typeof html !== 'string') return html;
    R.forEach(function (p) { html = html.split(p[0]).join(p[1]); });
    return html;
  }
  var customerPages = ['pageHome', 'pageService', 'pageBooking', 'pagePayResult', 'pageMine', 'pageOrders', 'pageDetail', 'pageReview', 'pageAgreement'];
  customerPages.forEach(function (n) {
    if (typeof window[n] === 'function' && !window[n].__hideOffline) {
      var orig = window[n];
      var wrapped = function () { return fix(orig.apply(this, arguments)); };
      wrapped.__hideOffline = true;
      window[n] = wrapped;
    }
  });
  if (typeof window.pageAdminSettings === 'function' && !window.pageAdminSettings.__hideOffline) {
    var origAdmin = window.pageAdminSettings;
    var wrappedAdmin = function () {
      return origAdmin.apply(this, arguments)
        .split('线下收款模式').join('线下收款模式（仅后台记账）')
        .split('开启后客户下单不拉起微信支付，由你确认收款后进入待确认档期').join('开启后客户页不展示任何收款信息，仅在你确认收款后推进订单状态');
    };
    wrappedAdmin.__hideOffline = true;
    window.pageAdminSettings = wrappedAdmin;
  }
  if (typeof render === 'function') render();
})();