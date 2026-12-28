// 微信 We 分析：benefit_action 的 action 和 tab 均为字符串属性。
export function reportBenefit(action, tab) {
  // #ifdef MP-WEIXIN
  if (typeof wx === 'undefined' || typeof wx.reportEvent !== 'function') return
  try {
    wx.reportEvent('benefit_action', { action, tab })
  } catch (error) {
    // 统计失败不能阻断导航、图片预览或领取。
    console.warn('福利事件上报失败', error)
  }
  // #endif
}
