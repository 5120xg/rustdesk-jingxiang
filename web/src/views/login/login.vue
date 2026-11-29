<template>
  <main class="sign-in" aria-labelledby="sign-in-title">
    <section class="sign-in-brand" aria-labelledby="ops-title">
      <div class="sign-in-wordmark"><BrandMark /><span translate="no">{{ APP_NAME }}</span></div>
      <div class="brand-message">
        <p class="brand-kicker">{{ copy('access') }}</p>
        <p id="ops-title" class="brand-title">{{ copy('hero') }}</p>
        <p class="brand-description">{{ copy('description') }}</p>
        <div class="brand-diagram" aria-hidden="true">
          <svg viewBox="0 0 480 184" fill="none">
            <defs>
              <pattern id="sign-in-grid" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="#35585c" />
              </pattern>
              <linearGradient id="sign-in-routes" x1="80" y1="92" x2="405" y2="92" gradientUnits="userSpaceOnUse">
                <stop stop-color="#579387"/><stop offset=".52" stop-color="#a5f4dc"/><stop offset="1" stop-color="#579387"/>
              </linearGradient>
            </defs>
            <rect x="1" y="1" width="478" height="182" rx="18" fill="url(#sign-in-grid)" stroke="#2b464c"/>
            <path d="M85 42h58q14 0 14 14v23q0 13 13 13h46m48 0h44q15 0 15-15V56q0-14 14-14h58M85 142h58q14 0 14-14v-23q0-13 13-13m138 0q15 0 15 15v21q0 14 14 14h58" stroke="url(#sign-in-routes)" stroke-width="1.5"/>
            <rect x="56" y="27" width="30" height="30" rx="8" fill="#172b30" stroke="#579387"/>
            <path d="M64 36h14v9H64zm7 9v4m-4 0h8" stroke="#adead8" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="56" y="127" width="30" height="30" rx="8" fill="#172b30" stroke="#579387"/>
            <path d="M71 135a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-5 13v-1a5 5 0 1 1 10 0v1" stroke="#adead8" stroke-linecap="round"/>
            <rect x="395" y="27" width="30" height="30" rx="8" fill="#172b30" stroke="#579387"/>
            <path d="M404 43h3l3-6 3 10 3-4h3" stroke="#adead8" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="395" y="127" width="30" height="30" rx="8" fill="#172b30" stroke="#579387"/>
            <path d="M405 136h10v13h-10zm3 4h4m-4 4h4" stroke="#adead8" stroke-linecap="round"/>
            <rect x="212" y="64" width="56" height="56" rx="16" fill="#133b36" stroke="#6bc3ad"/>
            <path d="M235 81h-4a2 2 0 0 0-2 2v5m16 15h4a2 2 0 0 0 2-2v-4m-22 0v4a2 2 0 0 0 2 2h4m16-15v-5a2 2 0 0 0-2-2h-4m-10 16 10-10m-6 0h6v6" stroke="#a5f4dc" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <ul class="brand-capabilities">
          <li>{{ copy('devices') }}</li><li>{{ copy('accounts') }}</li><li>{{ copy('audit') }}</li>
        </ul>
      </div>
    </section>

    <section class="sign-in-body">
      <div class="sign-in-top">
        <div class="compact-wordmark"><BrandMark /><span translate="no">{{ APP_NAME }}</span></div>
        <label class="language-picker">
          <span class="visually-hidden">{{ T('Language') }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
          <select :value="appStore.setting.lang" @change="appStore.changeLang($event.target.value)">
            <option v-for="(locale, code) in appStore.setting.langs" :key="code" :value="code">{{ locale.name }}</option>
          </select>
        </label>
      </div>
      <div class="sign-in-form-wrap">
        <p class="form-kicker">{{ copy('workspace') }}</p>
        <h1 id="sign-in-title">{{ copy('login') }}</h1>
        <p class="form-intro">{{ copy('subtitle') }}</p>

        <p v-if="loadingOptions" class="sign-in-notice" role="status">{{ copy('loading') }}</p>
        <div v-else-if="optionsError" class="sign-in-notice" role="alert">
          <p>{{ copy('unavailable') }}</p>
          <button type="button" class="quiet-action" @click="loadLoginOptions">{{ copy('retry') }}</button>
        </div>
        <template v-else>
          <form v-if="!disablePwd" class="sign-in-form" novalidate @submit.prevent="login">
            <div class="sign-in-field">
              <label for="login-username">{{ T('Username') }}</label>
              <input id="login-username" ref="usernameInput" v-model="form.username" name="username"
                autocomplete="username" autocapitalize="none" spellcheck="false" required
                :aria-invalid="invalid.username || undefined" :aria-describedby="invalid.username ? 'username-error' : undefined"
                @input="invalid.username = false">
              <span v-if="invalid.username" id="username-error" class="field-error">{{ copy('required') }}</span>
            </div>
            <div class="sign-in-field">
              <label for="login-password">{{ T('Password') }}</label>
              <div class="sign-in-password">
                <input id="login-password" ref="passwordInput" v-model="form.password" :type="showPassword ? 'text' : 'password'"
                  name="password" autocomplete="current-password" required :aria-invalid="invalid.password || undefined"
                  :aria-describedby="invalid.password ? 'password-error' : undefined" @input="invalid.password = false">
                <button type="button" class="password-action" :aria-label="copy(showPassword ? 'hidePassword' : 'password')"
                  aria-controls="login-password" @click="showPassword = !showPassword">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                    <path d="M2.9 12s3.6-6 9.1-6 9.1 6 9.1 6-3.6 6-9.1 6-9.1-6-9.1-6Z"/><circle cx="12" cy="12" r="2.6"/>
                    <path v-if="showPassword" d="m4 20 16-16"/>
                  </svg>
                </button>
              </div>
              <span v-if="invalid.password" id="password-error" class="field-error">{{ copy('required') }}</span>
            </div>
            <div v-if="needsCaptcha" class="sign-in-field">
              <label for="login-captcha">{{ T('Captcha') }}</label>
              <div class="captcha-entry">
                <input id="login-captcha" ref="captchaInput" v-model="form.captcha" name="captcha" type="text"
                  autocomplete="off" autocapitalize="none" spellcheck="false" required
                  :aria-invalid="invalid.captcha || undefined" :aria-describedby="invalid.captcha ? 'captcha-error' : undefined" @input="invalid.captcha = false">
                <button type="button" class="captcha-refresh" :aria-label="copy('refreshCode')" :disabled="captchaLoading" @click="loadCaptcha">
                  <img v-if="captchaCode" :src="captchaCode.b64" alt="" width="108" height="40">
                  <span v-else>{{ copy('refreshCode') }}</span>
                </button>
              </div>
              <span v-if="invalid.captcha" id="captcha-error" class="field-error">{{ copy('required') }}</span>
            </div>
            <el-button native-type="submit" type="primary" class="sign-in-submit" :loading="submitting" :disabled="submitting">
              {{ T('Login') }} <span aria-hidden="true">→</span>
            </el-button>
            <RouterLink v-if="allowRegister" class="sign-in-register" :to="{ name: 'Register' }">{{ T('Register') }}</RouterLink>
          </form>
          <div v-if="options.length" class="sign-in-providers">
            <p v-if="!disablePwd" class="sign-in-divider">{{ T('or login in with') }}</p>
            <button v-for="provider in options" :key="provider" type="button" class="provider-button" @click="handleOidc(provider)">
              <img :src="providerImages[provider.toLowerCase()] || oidcImage" alt="" width="18" height="18">
              {{ T(provider) }}
            </button>
          </div>
          <p v-if="loginError" class="field-error login-error" role="alert">{{ loginError }}</p>
          <p v-if="disablePwd && !options.length" class="sign-in-notice" role="status">{{ copy('disabled') }}</p>
        </template>
      </div>
    </section>
  </main>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'
import { loginOptions, captcha } from '@/api/login'
import { getCode, removeCode } from '@/utils/auth'
import { APP_NAME, consoleText } from '@/utils/brand'
import { T } from '@/utils/i18n'
import BrandMark from '@/components/BrandMark.vue'
import googleImage from '@/assets/google.png'
import githubImage from '@/assets/github.png'
import oidcImage from '@/assets/oidc.png'
import webauthImage from '@/assets/webauth.png'

const appStore = useAppStore()
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
const copy = key => consoleText(appStore.setting.lang, key)
const providerImages = { google: googleImage, github: githubImage, oidc: oidcImage, webauth: webauthImage }
const os = navigator.platform
const agent = navigator.userAgent
const platform = /^Mac/.test(os) ? 'mac' : /^Win/.test(os) ? 'windows' : /Android/i.test(agent) ? 'android' : /^Linux/.test(os) ? 'linux' : os
const browser = /edg/i.test(agent) ? 'Edge' : /chrome|crios/i.test(agent) ? 'Chrome' : /firefox|fxios/i.test(agent) ? 'Firefox' : /safari/i.test(agent) ? 'Safari' : 'Unknown Browser'
const form = reactive({ username: '', password: '', platform, captcha: '', captcha_id: '' })
const invalid = reactive({ username: false, password: false, captcha: false })
const usernameInput = ref()
const passwordInput = ref()
const captchaInput = ref()
const options = ref([])
const allowRegister = ref(false)
const disablePwd = ref(false)
const loadingOptions = ref(true)
const optionsError = ref(false)
const showPassword = ref(false)
const submitting = ref(false)
const needsCaptcha = ref(false)
const captchaLoading = ref(false)
const captchaCode = ref(null)
const loginError = ref('')
const redirect = () => {
  const path = route.query.redirect
  return typeof path === 'string' && /^\/(?![/\\])/.test(path) && !/^\/(?:login|register)(?:[/?#]|$)/.test(path) ? path : '/'
}

async function loadCaptcha() {
  if (captchaLoading.value) return
  needsCaptcha.value = true
  captchaLoading.value = true
  try {
    const res = await captcha()
    if (res?.data?.captcha?.id && res.data.captcha.b64) {
      captchaCode.value = res.data.captcha
      form.captcha_id = captchaCode.value.id
      form.captcha = ''
    }
  } catch {
    // The refresh button remains usable when this request fails.
  } finally {
    captchaLoading.value = false
  }
}

async function login() {
  if (submitting.value || disablePwd.value) return
  loginError.value = ''
  invalid.username = !form.username.trim()
  invalid.password = !form.password
  invalid.captcha = needsCaptcha.value && !form.captcha.trim()
  if (invalid.username || invalid.password || invalid.captcha) {
    await nextTick()
    ;(invalid.username ? usernameInput : invalid.password ? passwordInput : captchaInput).value?.focus()
    return
  }
  submitting.value = true
  try {
    await userStore.login({ ...form, username: form.username.trim() })
    form.password = ''
    await router.replace(redirect())
  } catch (error) {
    if (error?.code === 110) {
      await loadCaptcha()
      await nextTick()
      captchaInput.value?.focus()
    }
    loginError.value = copy(error?.response?.status === 429 ? 'throttled' : 'invalid')
  } finally {
    submitting.value = false
  }
}

async function handleOidc(provider) {
  loginError.value = ''
  if (!await userStore.oidc(provider, platform, browser)) loginError.value = copy('unavailable')
}

async function loadLoginOptions() {
  loadingOptions.value = true
  optionsError.value = false
  try {
    const { data } = await loginOptions()
    if (!data || (data.ops != null && !Array.isArray(data.ops))) throw new Error('Invalid sign-in options')
    options.value = [...new Set((data.ops ?? []).filter(op => typeof op === 'string' && op.trim()))]
    disablePwd.value = Boolean(data.disable_pwd)
    allowRegister.value = Boolean(data.register)
    if (!disablePwd.value && data.need_captcha) await loadCaptcha()
    if (data.auto_oidc && options.value.length) handleOidc(options.value[0])
  } catch {
    optionsError.value = true
  } finally {
    loadingOptions.value = false
  }
}

onMounted(async () => {
  const code = getCode()
  if (code) {
    const res = await userStore.query(code)
    if (res) {
      removeCode()
      await router.replace(redirect())
      return
    }
  }
  await loadLoginOptions()
})
</script>

<style scoped>
.sign-in { min-height: 100vh; min-height: 100dvh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .94fr); background: var(--console-surface); color: var(--console-text); }
.sign-in-brand { display: flex; flex-direction: column; justify-content: center; position: relative; padding: 6rem clamp(2.75rem, 6vw, 6.8rem) 3.5rem; background: radial-gradient(ellipse at 82% 58%, #17363a 0%, #101e27 70%); color: #eef6f7; }
.sign-in-wordmark, .compact-wordmark { display: flex; align-items: center; gap: .7rem; font-weight: 700; font-size: 1rem; letter-spacing: .01em; }
.sign-in-wordmark { position: absolute; top: 2.8rem; left: clamp(2.75rem, 6vw, 6.8rem); }
.brand-message { max-width: 36rem; }
.brand-kicker, .form-kicker { margin: 0 0 1.25rem; font-size: .76rem; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
.brand-kicker { color: #a5f4dc; }
.brand-title { margin: 0; font-size: clamp(2.65rem, 4.5vw, 4.6rem); line-height: 1.12; font-weight: 720; letter-spacing: -.035em; text-wrap: balance; }
.brand-description { max-width: 25rem; margin: 1.35rem 0 0; font-size: 1.04rem; line-height: 1.65; color: #b6c8ce; }
.brand-diagram { margin-block: 2.1rem 1.4rem; max-width: 32rem; }
.brand-diagram svg { width: 100%; display: block; }
.brand-capabilities { padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: .6rem 1.4rem; margin: 0; color: #c4d7d9; font-size: .78rem; }
.brand-capabilities li::before { content: ""; display: inline-block; vertical-align: .16em; width: 5px; height: 5px; margin-right: .55rem; border-radius: 50%; background: #86d7be; }
.sign-in-body { display: flex; flex-direction: column; min-width: 0; padding: 2.7rem clamp(2.25rem, 5vw, 5rem) 4rem; }
.sign-in-top { display: flex; align-items: center; justify-content: flex-end; }
.compact-wordmark { display: none; }
.language-picker { display: flex; align-items: center; gap: .38rem; padding: 0 .65rem; height: 2.6rem; border: 1px solid var(--console-line); border-radius: .5rem; color: var(--console-muted); }
.language-picker svg { width: 1rem; flex: none; }
.language-picker select { background: var(--console-surface); color: var(--console-text); border: 0; font: inherit; font-size: .8rem; cursor: pointer; }
.sign-in-form-wrap { width: min(100%, 24rem); margin: auto; padding-block: clamp(2rem, 9vh, 5rem); }
.form-kicker { color: var(--console-accent); margin-bottom: .65rem; }
.sign-in-form-wrap h1 { margin: 0; font-size: clamp(2rem, 3.2vw, 2.8rem); line-height: 1.18; letter-spacing: -.035em; text-wrap: balance; }
.form-intro { color: var(--console-muted); margin: .85rem 0 1.9rem; line-height: 1.55; }
.sign-in-form { display: grid; gap: 1.05rem; }
.sign-in-field { display: grid; gap: .5rem; min-width: 0; }
.sign-in-field label { font-size: .88rem; font-weight: 640; }
.sign-in-field input { box-sizing: border-box; min-width: 0; width: 100%; min-height: 3rem; padding: .65rem .9rem; color: var(--console-text); background: var(--console-surface); border: 1px solid var(--console-control-line); border-radius: .55rem; font: inherit; font-size: 1rem; }
.sign-in-field input[aria-invalid="true"] { border-color: var(--console-danger); }
.sign-in-field input:focus { border-color: var(--console-accent); }
.sign-in-password { position: relative; }
.sign-in-password input { padding-right: 3.05rem; }
.password-action { position: absolute; inset: 2px 2px 2px auto; width: 2.75rem; display: grid; place-items: center; border: 0; border-radius: .45rem; color: var(--console-muted); background: transparent; cursor: pointer; }
.password-action svg { width: 1.15rem; }
.password-action:hover, .captcha-refresh:hover { background: var(--console-hover); }
.captcha-entry { display: grid; grid-template-columns: minmax(0, 1fr) minmax(6.5rem, auto); gap: .55rem; }
.captcha-refresh { min-height: 3rem; background: var(--console-surface); color: var(--console-accent); font: inherit; font-size: .75rem; border: 1px solid var(--console-control-line); border-radius: .55rem; cursor: pointer; }
.captcha-refresh img { display: block; margin: auto; object-fit: contain; }
.sign-in-submit { min-height: 3rem; margin: .1rem 0 0; font-size: .95rem; border-radius: .55rem; }
.sign-in-submit span[aria-hidden] { font-size: 1.15rem; margin-inline-start: .85rem; }
.sign-in-register, .quiet-action { justify-self: center; color: var(--console-accent); font: inherit; font-size: .85rem; }
.quiet-action { background: none; border: 0; min-height: 2.75rem; padding: 0; cursor: pointer; text-decoration: underline; }
.sign-in-notice { border: 1px solid var(--console-line); border-radius: .6rem; color: var(--console-muted); background: var(--console-canvas); padding: .75rem 1rem; }
.sign-in-notice p { margin: 0; }
.field-error { color: var(--console-danger); font-size: .8rem; }
.login-error { margin: 0; padding: .7rem .85rem; border-inline-start: 3px solid currentColor; background: var(--console-danger-surface); line-height: 1.5; }
.sign-in-providers { display: grid; gap: .55rem; }
.sign-in-divider { display: flex; gap: .75rem; align-items: center; font-size: .8rem; color: var(--console-muted); margin: 1.35rem 0 .15rem; }
.sign-in-divider::before, .sign-in-divider::after { content: ""; flex: 1; height: 1px; background: var(--console-line); }
.provider-button { display: flex; align-items: center; justify-content: center; gap: .65rem; min-height: 2.75rem; border: 1px solid var(--console-control-line); border-radius: .55rem; color: var(--console-text); background: var(--console-surface); font: inherit; cursor: pointer; }
.provider-button:hover { background: var(--console-hover); }
@media (max-width: 767px) {
  .sign-in { display: block; }
  .sign-in-brand { display: none; }
  .sign-in-body { min-height: 100dvh; padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1.5rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left)); box-sizing: border-box; }
  .sign-in-top { justify-content: space-between; gap: .45rem; }
  .compact-wordmark { display: flex; min-width: 0; font-size: .9rem; }
  .sign-in-form-wrap { margin-top: 0; padding-block: clamp(2.7rem, 9vh, 4.5rem); }
}
</style>
