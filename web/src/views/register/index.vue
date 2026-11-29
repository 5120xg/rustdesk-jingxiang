<template>
  <main class="register-page" aria-labelledby="registration-title">
    <div class="login-card">
      <div class="register-brand"><BrandMark /><strong translate="no">{{ APP_NAME }}</strong></div>
      <h1 id="registration-title">{{ T('Register') }}</h1>
      <el-form ref="f" :model="form" label-position="top" class="login-form" :rules="rules" @submit.prevent="submit">
        <el-form-item :label="T('Username')" prop="username">
          <el-input v-model="form.username" name="username" autocomplete="username" class="login-input"></el-input>
        </el-form-item>

        <el-form-item :label="T('Email')" prop="email">
          <el-input v-model="form.email" name="email" type="email" autocomplete="email" class="login-input"></el-input>
        </el-form-item>

        <el-form-item :label="T('Password')" prop="password">
          <el-input v-model="form.password" name="password" autocomplete="new-password" type="password" show-password
                    class="login-input"></el-input>
        </el-form-item>
        <el-form-item :label="T('ConfirmPassword')" prop="confirm_password">
          <el-input v-model="form.confirm_password" name="confirm_password" autocomplete="new-password" type="password" show-password
                    class="login-input"></el-input>
        </el-form-item>
        <el-form-item label="">
          <el-button native-type="submit" class="login-button" type="primary" :loading="submitting" :disabled="submitting">{{ T('Submit') }}</el-button>
          <el-button @click="toLogin" class="login-button">{{ T('ToLogin') }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </main>
</template>

<script setup>
  import { reactive, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { T } from '@/utils/i18n'
  import { useRouter } from 'vue-router'
  import BrandMark from '@/components/BrandMark.vue'
  import { APP_NAME } from '@/utils/brand'
  import { register } from '@/api/user'
  import { useUserStore } from '@/store/user'

  const router = useRouter()
  const userStore = useUserStore()
  const form = reactive({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const rules = {
    username: [
      { required: true, message: T('ParamRequired', { param: T('Username') }), trigger: 'blur' },
    ],
    // email: [
    //   { required: true, message: T('ParamRequired', { param: T('Email') }), trigger: 'blur' },
    // ],
    password: [
      { required: true, message: T('ParamRequired', { param: T('Password') }), trigger: 'blur' },
    ],
    confirm_password: [
      { required: true, message: T('ParamRequired', { param: T('ConfirmPassword') }), trigger: 'blur' },
      {
        validator: (rule, value, callback) => {
          if (value !== form.password) {
            callback(new Error(T('PasswordNotMatchConfirmPassword')))
          } else {
            callback()
          }
        }, trigger: 'blur',
      },
    ],
  }
  const f = ref(null)
  const submitting = ref(false)
  const submit = async () => {
    if (submitting.value) return
    submitting.value = true
    try {
      if (await f.value.validate().catch(() => false)) {
        const res = await register(form)
        if (res?.data?.session !== true) {
          ElMessage.error(T('InvalidLoginResponse'))
          return
        }
        userStore.saveUserData(res.data)
        router.replace('/')
      }
    } catch {
      // The existing request handler reports registration failures.
    } finally {
      submitting.value = false
    }
  }
  const toLogin = () => {
    router.push('/login')

  }
</script>

<style scoped>
.register-page { min-height: 100dvh; display: grid; align-items: center; justify-items: center; box-sizing: border-box; padding: 1.25rem; background: var(--console-canvas); }
.login-card { width: min(100%, 27rem); box-sizing: border-box; background: var(--console-surface); border: 1px solid var(--console-line); border-radius: .85rem; padding: clamp(1.15rem, 5vw, 2.2rem); }
.register-brand { display: flex; align-items: center; gap: .7rem; }
h1 { margin: 1.35rem 0 1rem; font-size: 1.65rem; }
.login-input { width: 100%; }
.login-input :deep(.el-input__wrapper) { min-height: 2.75rem; }
.login-button { min-height: 2.75rem; }
.login-card :deep(:focus-visible) { outline: 2px solid var(--console-focus); outline-offset: 2px; }
</style>
