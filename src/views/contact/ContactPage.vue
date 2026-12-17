<script setup>
import { reactive, ref, computed } from 'vue'

// 留言表单：仅前端校验收敛提示，提交后本地反馈（未接后端接口）
const form = reactive({
  name: '',
  contact: '',
  type: '订单问题',
  content: '',
})

const submitted = ref(false)
// 未交互前不展示校验提示，避免空表单进去一片红
const attempted = ref(false)
const touched = reactive({ name: false, contact: false, content: false })

const types = ['订单问题', '退换货', '发票问题', '账号问题', '商务合作', '其他']

const contactInfo = [
  { label: '客服热线', value: '400-800-1234', desc: '每日 08:00 - 20:00' },
  { label: '客服邮箱', value: 'service@bookmall.example', desc: '12 小时内回复' },
  { label: '公司地址', value: '海南省海口市美兰区人民大道 58 号', desc: '工作日 09:00 - 18:00' },
  { label: '商务合作', value: 'bd@bookmall.example', desc: '仅接收合作类邮件' },
]

const contentLength = computed(() => form.content.trim().length)

const errors = computed(() => {
  const result = {}
  if (!form.name.trim()) result.name = '请填写您的称呼'
  if (!form.contact.trim()) result.contact = '请填写手机号或邮箱'
  else if (
    !/^1\d{10}$/.test(form.contact.trim()) &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact.trim())
  ) {
    result.contact = '手机号或邮箱格式不正确'
  }
  if (form.content.trim().length < 10) result.content = '请至少填写 10 个字的描述，便于我们定位问题'
  return result
})

const canSubmit = computed(() => Object.keys(errors.value).length === 0)

const showError = (field) => (attempted.value || touched[field]) && errors.value[field]

const handleSubmit = () => {
  attempted.value = true
  if (!canSubmit.value) return
  submitted.value = true
}

const resetForm = () => {
  form.name = ''
  form.contact = ''
  form.type = '订单问题'
  form.content = ''
  attempted.value = false
  touched.name = false
  touched.contact = false
  touched.content = false
  submitted.value = false
}
</script>

<template>
  <div class="contact-page">
    <div class="contact-page-navbar">
      <div class="contact-page-navbar-wrapper">
        <h1 class="contact-page-navbar-title-left">联系我们</h1>
        <h1 class="contact-page-navbar-title-right">
          <router-link to="/">首页</router-link>
        </h1>
      </div>
      <div class="contact-page-navbar-divider"></div>
    </div>

    <div class="contact-page-main">
      <!-- 联系方式 -->
      <section class="contact-page-card">
        <h2 class="contact-page-section-title">联系方式</h2>
        <ul class="contact-page-info-list">
          <li v-for="item in contactInfo" :key="item.label" class="contact-page-info-item">
            <div class="contact-page-info-label">{{ item.label }}</div>
            <div class="contact-page-info-value">{{ item.value }}</div>
            <div class="contact-page-info-desc">{{ item.desc }}</div>
          </li>
        </ul>
      </section>

      <!-- 留言反馈 -->
      <section class="contact-page-card">
        <h2 class="contact-page-section-title">留言反馈</h2>

        <p v-if="submitted" class="contact-page-success" role="status">
          留言已提交，我们会在 1 个工作日内通过您留下的联系方式回复。
          <button type="button" class="contact-page-link-btn" @click="resetForm">再写一条</button>
        </p>

        <form v-else class="contact-page-form" @submit.prevent="handleSubmit">
          <div class="contact-page-form-row">
            <label class="contact-page-field">
              <span class="contact-page-field-label">称呼</span>
              <input
                v-model="form.name"
                type="text"
                placeholder="怎么称呼您"
                @blur="touched.name = true"
              />
              <span v-if="showError('name')" class="contact-page-field-error">
                {{ errors.name }}
              </span>
            </label>
            <label class="contact-page-field">
              <span class="contact-page-field-label">联系方式</span>
              <input
                v-model="form.contact"
                type="text"
                placeholder="手机号或邮箱"
                @blur="touched.contact = true"
              />
              <span v-if="showError('contact')" class="contact-page-field-error">
                {{ errors.contact }}
              </span>
            </label>
            <label class="contact-page-field">
              <span class="contact-page-field-label">问题类型</span>
              <select v-model="form.type">
                <option v-for="type in types" :key="type" :value="type">{{ type }}</option>
              </select>
            </label>
          </div>

          <label class="contact-page-field contact-page-field-block">
            <span class="contact-page-field-label">问题描述</span>
            <textarea
              v-model="form.content"
              rows="5"
              maxlength="500"
              placeholder="请描述遇到的问题，如订单号、商品名称等"
              @blur="touched.content = true"
            ></textarea>
            <span class="contact-page-field-hint"> {{ contentLength }}/500，至少 10 个字 </span>
            <span v-if="showError('content')" class="contact-page-field-error">
              {{ errors.content }}
            </span>
          </label>

          <button type="submit" class="contact-page-submit" :disabled="!canSubmit">提交留言</button>
        </form>

        <p class="contact-page-tip">
          紧急问题请直接拨打客服热线
          <a href="tel:4008001234">400-800-1234</a>
          ，或查看
          <router-link to="/service">客服服务</router-link>
          中的常见问题。
        </p>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.contact-page {
  width: 100%;
  min-height: 100vh;
  background: #f7f7f7;
  padding-bottom: 48px;
}

.contact-page-navbar {
  width: 90%;
  margin: 0 auto;
  padding-top: 24px;
}

.contact-page-navbar-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.contact-page-navbar-title-left {
  font-size: 30px;
  font-weight: 600;
  color: #222;
}

.contact-page-navbar-title-right {
  font-size: 16px;

  a {
    color: #666;
    text-decoration: none;

    &:hover {
      color: #ff9800;
    }
  }
}

.contact-page-navbar-divider {
  height: 1px;
  background: #e5e5e5;
  margin-top: 16px;
}

.contact-page-main {
  width: 90%;
  margin: 24px auto 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.contact-page-card {
  background: #fff;
  border-radius: 12px;
  padding: 28px 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.contact-page-section-title {
  font-size: 20px;
  color: #222;
  margin-bottom: 20px;
}

.contact-page-info-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.contact-page-info-item {
  border-left: 3px solid #ff9800;
  padding-left: 14px;
}

.contact-page-info-label {
  font-size: 13px;
  color: #999;
  margin-bottom: 6px;
}

.contact-page-info-value {
  font-size: 15px;
  color: #222;
  font-weight: 600;
  line-height: 1.6;
  word-break: break-all;
}

.contact-page-info-desc {
  font-size: 12px;
  color: #aaa;
  margin-top: 4px;
}

.contact-page-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.contact-page-form-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.contact-page-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.contact-page-field-label {
  font-size: 14px;
  color: #555;
}

.contact-page-field input,
.contact-page-field select,
.contact-page-field textarea {
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  color: #222;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #ff9800;
  }
}

.contact-page-field textarea {
  resize: vertical;
  line-height: 1.7;
}

.contact-page-field-hint {
  font-size: 12px;
  color: #aaa;
}

.contact-page-field-error {
  font-size: 12px;
  color: #e5433c;
}

.contact-page-submit {
  align-self: flex-start;
  height: 44px;
  padding: 0 34px;
  border: none;
  border-radius: 8px;
  background: #222;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #ff9800;
  }

  &:disabled {
    background: #d8d8d8;
    cursor: not-allowed;
  }
}

.contact-page-success {
  background: #f3faf1;
  border: 1px solid #d6ecd0;
  color: #3f8c34;
  border-radius: 8px;
  padding: 16px 18px;
  font-size: 14px;
  line-height: 1.8;
}

.contact-page-link-btn {
  background: none;
  border: none;
  color: #3f8c34;
  text-decoration: underline;
  cursor: pointer;
  font-size: 14px;
  padding: 0 4px;
}

.contact-page-tip {
  margin-top: 18px;
  font-size: 13px;
  color: #999;

  a {
    color: #ff9800;
    text-decoration: none;
  }
}

@media (max-width: 960px) {
  .contact-page-info-list,
  .contact-page-form-row {
    grid-template-columns: 1fr;
  }
}
</style>
