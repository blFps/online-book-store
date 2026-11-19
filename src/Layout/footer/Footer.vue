<script setup>
defineOptions({
  name: 'footerIndex',
})
</script>

<template>
  <div class="global-footer">
    <div class="global-footer-upper">
      <div class="global-footer-col">
        <h2>图书商城</h2>
        <p>为您提供优质的图书购物体验</p>
      </div>
      <div class="global-footer-col">
        <h2>关于我们</h2>
        <p>公司简介</p>
        <p>联系我们</p>
      </div>
      <div class="global-footer-col">
        <h2>帮助中心</h2>
        <p>购物指南</p>
        <p>支付方式</p>
      </div>
      <div class="global-footer-col">
        <h2>关注我们</h2>
        <div class="footer-socials">
          <a href="#" class="footer-social footer-social-blue"></a>
          <a href="#" class="footer-social footer-social-green"></a>
          <a href="#" class="footer-social footer-social-red"></a>
        </div>
      </div>
    </div>
    <div class="global-footer-divider"></div>
    <div class="global-footer-lowwer">
      <p>计科2班 黄柏霖 202515005988</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.global-footer {
  width: 100%;
  background: #222;
  color: #e0e0e0;
}

.global-footer-upper {
  width: 90%;
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
  padding: 30px 0 10px 0;
  margin: 0 auto;
}

.global-footer-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0 18px;
}

.global-footer-col h2 {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 12px;
}

.global-footer-col p {
  font-size: 16px;
  margin: 3px 0;
  cursor: pointer;
}

.footer-socials {
  display: flex;
  gap: 18px;
  margin-top: 12px;
}

.footer-social {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: inline-block;
}

.footer-social-blue {
  background: #448aff;
}

.footer-social-green {
  background: #2ecc71;
}

.footer-social-red {
  background: #ff5252;
}

.global-footer-divider {
  width: 90%;
  height: 1px;
  background-color: #444;
  margin: 25px auto;
}

.global-footer-lowwer {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 48px;
  padding-bottom: 10px;
}

.global-footer-lowwer p {
  font-size: 17px;
  text-align: center;
}

.home-main-center {
  display: flex;
  flex-direction: row;
  width: 100%;
  max-width: 1200px;
  min-height: 360px;
  background: white;
  border-radius: 20px;
  margin: 0 auto;
}
</style>
