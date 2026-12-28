<template>
  <view class="benefits">
    <Ztl>
      <template v-slot:navName>福利羊毛</template>
    </Ztl>
    <view class="tabs">
      <button
        v-for="(item, index) in offers"
        :key="item.id"
        class="offer-tab"
        :class="{ selected: activeIndex === index }"
        :aria-label="item.name + (activeIndex === index ? '，已选中' : '')"
        @tap="selectTab(index)"
      >{{ item.name }}</button>
    </view>
    <view class="offer-description">{{ currentOffer.description }}</view>
    <image
      v-if="currentOffer.image"
      :key="currentOffer.image"
      class="poster"
      :src="currentOffer.image"
      mode="aspectFit"
      :aria-label="currentOffer.name + '，长按可保存'"
      :show-menu-by-longpress="true"
      @longpress="onPosterLongPress"
    />
    <view v-if="currentOffer.image" class="tip">长按海报可保存图片</view>
    <view v-if="currentOffer.appId" class="coupon-action">
      <button class="claim" @tap="openCoupon">去美团领外卖券</button>
    </view>
    <view class="notice">
      <view>你享优惠，我们也可能获得一份推广奖励。</view>
      <view>互利互惠，感谢你对 GDUTDay 的支持 ❤️</view>
    </view>
    <view class="notice">具体优惠及使用规则以活动页面为准。</view>
  </view>
</template>

<script>
import { reportBenefit } from '@/utils/benefitAnalytics'
import Ztl from '@/components/common/Ztl.vue'

// 仅填写自有推广位、允许小程序投放的通用券包。图片放在本分包 static 下。
// 直达时填写联盟提供的目标 appId 和完整 path（保留推广参数），也可只配海报。
const takeaway = {
  id: 'takeaway',
  name: '外卖券包',
  description: '点餐前先领美团外卖券，结算时查看可用优惠。',
  image: '',
  appId: '',
  path: '',
}
const hasDirectLink = Boolean(takeaway.appId && takeaway.path)

const offers = [
  ...(takeaway.image || hasDirectLink
    ? [{ ...takeaway, appId: hasDirectLink ? takeaway.appId : '' }]
    : []),
  {
    id: 'alipay',
    name: '支付宝红包',
    description: '用支付宝扫一扫领红包，付款时可抵扣。',
    image: '/pages/profile/My/static/alipay.png',
  },
  {
    id: 'didi',
    name: '滴滴打车券',
    description: '仅限同城用户，微信扫码领券，最高优惠 70 元。',
    image: '/pages/profile/My/static/didi.png',
  },
]

export default {
  components: { Ztl },
  data() {
    return { offers, activeIndex: 0 }
  },
  onReady() {
    // 所有已配置的标签同屏展示。从其他小程序返回不重复计数。
    this.offers.forEach(offer => reportBenefit('tab_show', offer.id))
    reportBenefit('content_show', this.currentOffer.id)
  },
  computed: {
    currentOffer() {
      return this.offers[this.activeIndex]
    },
  },
  methods: {
    selectTab(index) {
      const offer = this.offers[index]
      reportBenefit('tab_click', offer.id)
      if (this.activeIndex === index) return
      this.activeIndex = index
      reportBenefit('content_show', offer.id)
    },
    openCoupon() {
      const { appId, path } = this.currentOffer
      if (!appId || !path) return
      reportBenefit('claim_click', this.currentOffer.id)
      uni.navigateToMiniProgram({
        appId,
        path,
        fail(error) {
          if (!/cancel/i.test(error.errMsg || '')) {
            uni.showToast({ title: '暂时无法打开券包，请稍后再试', icon: 'none' })
          }
        },
      })
    },
    onPosterLongPress() {
      reportBenefit('poster_longpress', this.currentOffer.id)
    },
  },
}
</script>

<style scoped>
.benefits {
  display: flex;
  flex-direction: column;
  height: 100vh;
  box-sizing: border-box;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #f6f7f8;
  color: #30343b;
}
.tabs {
  display: flex;
  background: #fff;
}
.offer-tab {
  position: relative;
  flex: 1;
  padding: 0;
  white-space: nowrap;
  background: transparent;
  color: #60666d;
  font-size: 30rpx;
  line-height: 88rpx;
  border-radius: 0;
}
.offer-tab::after {
  border: none;
}
.offer-tab.selected {
  color: #226a37;
  font-weight: 600;
}
.offer-tab.selected::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 64rpx;
  height: 6rpx;
  background: #33834a;
  border-radius: 4rpx;
}
.offer-description {
  margin: 24rpx 24rpx 20rpx;
  font-size: 28rpx;
  line-height: 1.5;
  text-align: center;
}
.poster {
  flex: 1;
  height: 0;
  min-height: 320rpx;
  width: calc(100% - 64rpx);
  align-self: center;
  object-fit: contain;
}
.tip, .notice {
  color: #656b72;
  font-size: 24rpx;
  line-height: 1.5;
  margin: 16rpx 32rpx 0;
  text-align: center;
}
.coupon-action {
  margin: 24rpx 32rpx;
}
.offer-description + .coupon-action {
  flex: 1;
  display: flex;
  align-items: center;
}
.claim {
  width: 100%;
  background: #226a37;
  color: #fff;
  font-size: 30rpx;
}
</style>
