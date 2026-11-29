<template>
  <div>
    <el-card class="list-query user-filters" shadow="never">
      <p class="user-summary">{{ copy('headingUsers') }}</p>
      <el-form inline label-position="top" @submit.prevent="handlerQuery">
        <el-form-item :label="T('Username')">
          <el-input v-model="listQuery.username" clearable autocomplete="off" />
        </el-form-item>
        <el-form-item>
          <el-button native-type="submit" type="primary">{{ T('Filter') }}</el-button>
          <el-button v-if="router.hasRoute('UserAdd')" type="primary" plain @click="toAdd">{{ T('Add') }}</el-button>
          <ExportControls :state="exportState" :disabled="listRes.loading || listRes.error || !listRes.total" @start="toExport" @cancel="cancelExport" />
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="list-body" shadow="never">
      <div v-if="listRes.error" class="user-load-error" role="alert">
        {{ copy('loadUsers') }} <el-button text type="primary" @click="getList">{{ copy('retry') }}</el-button>
      </div>
      <div v-else-if="compact" v-loading="listRes.loading" class="mobile-users" :aria-busy="listRes.loading">
        <el-empty v-if="!listRes.loading && !listRes.list?.length" :description="copy('noUsers')" />
        <article v-for="row in listRes.list" :key="row.id" class="mobile-user">
          <header>
            <div>
              <strong>{{ row.username }}</strong>
              <small>ID: {{ row.id }}</small>
            </div>
            <el-button plain type="primary" @click="toEdit(row)">{{ T('Edit') }}</el-button>
          </header>
          <details>
            <summary>{{ T('Userinfo') }}</summary>
            <dl>
              <dt>{{ T('Status') }}</dt>
              <dd><el-switch  :model-value="row.status" :disabled="pendingStatus.has(row.id)" :aria-label="T('Status') + ': ' + row.username"
                             :active-value="ENABLE_STATUS" :inactive-value="DISABLE_STATUS"
                             @change="changeStatus(row, $event)" /></dd>
              <dt>{{ T('Group') }}</dt><dd>{{ listRes.groups?.find(g => g.id === row.group_id)?.name || '—' }}</dd>
              <template v-for="[key, label] in detailFields" :key="key">
                <dt>{{ T(label) }}</dt><dd>{{ row[key] || '—' }}</dd>
              </template>
            </dl>
            <div class="user-actions">
              <el-button @click="toTag(row)">{{ T('UserTags') }}</el-button>
              <el-button @click="toAddressBook(row)">{{ T('UserAddressBook') }}</el-button>
              <el-button @click="changePass(row)">{{ T('ResetPassword') }}</el-button>
              <el-button type="danger" plain @click="remove(row)">{{ T('Delete') }}</el-button>
            </div>
          </details>
        </article>
      </div>
      <el-table v-else :data="listRes.list" v-loading="listRes.loading" :empty-text="copy('noUsers')">
        <el-table-column prop="id" label="ID" align="center" width="64"></el-table-column>
        <el-table-column prop="username" :label="T('Username')" align="center"/>
        <el-table-column prop="email" :label="T('Email')" align="center"/>
        <el-table-column prop="nickname" :label="T('Nickname')" align="center"/>
        <el-table-column :label="T('Group')" align="center">
          <template #default="{row}">
            <span v-if="row.group_id"> <el-tag>{{ listRes.groups?.find(g => g.id === row.group_id)?.name }} </el-tag> </span>
            <span v-else> - </span>
          </template>
        </el-table-column>
        <el-table-column :label="T('Status')" align="center">
          <template #default="{row}">
            <el-switch  :model-value="row.status" :disabled="pendingStatus.has(row.id)"
                       :aria-label="T('Status') + ': ' + row.username"
                       :active-value="ENABLE_STATUS"
                       :inactive-value="DISABLE_STATUS"
                       @change="changeStatus(row, $event)"
            ></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="remark" :label="T('Remark')" align="center"/>
        <el-table-column prop="created_at" :label="T('CreatedAt')" align="center"/>
        <el-table-column prop="updated_at" :label="T('UpdatedAt')" align="center"/>
        <el-table-column :label="T('Actions')" align="center" width="330" class-name="table-actions">
          <template #default="{row}">
            <el-button @click="toTag(row)">{{ T('UserTags') }}</el-button>
            <el-button @click="toAddressBook(row)">{{ T('UserAddressBook') }}</el-button>
            <el-button @click="toEdit(row)">{{ T('Edit') }}</el-button>
            <el-button type="warning" @click="changePass(row)">{{ T('ResetPassword') }}</el-button>
            <el-button type="danger" @click="remove(row)">{{ T('Delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-card class="list-page" shadow="never">
      <el-pagination background
                     layout="prev, pager, next, sizes, jumper"
                     :page-sizes="[10,20,50,100]"
                     v-model:page-size="listQuery.page_size"
                     v-model:current-page="listQuery.page"
                     :total="listRes.total">
      </el-pagination>
    </el-card>
  </div>
</template>

<script setup>
  import ExportControls from '@/components/ExportControls.vue'
  import { useRepositories, useDel, useToEditOrAdd, useChangePwd } from '@/views/user/composables'
  import { T } from '@/utils/i18n'
  import { DISABLE_STATUS, ENABLE_STATUS } from '@/utils/common_options'
  import { update } from '@/api/user'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, watch } from 'vue'
  import { useCompactLayout } from '@/utils/compact'
  import { useRouter } from 'vue-router'
  import { consoleText } from '@/utils/brand'
  import { useAppStore } from '@/store/app'
  const router = useRouter()
  const appStore = useAppStore()
  const pendingStatus = reactive(new Set())
  const copy = key => consoleText(appStore.setting.lang, key)
  const compact = useCompactLayout()
  const detailFields = [['email', 'Email'], ['nickname', 'Nickname'], ['remark', 'Remark'],
    ['created_at', 'CreatedAt'], ['updated_at', 'UpdatedAt']]
  //列表
  const {
    listRes,
    listQuery,
    handlerQuery,
    getList,
    getGroups,
    toExport, exportState, cancelExport,
  } = useRepositories()

  onMounted(getGroups)

  onMounted(getList)

  watch(() => listQuery.page, getList)
  watch(() => listQuery.page_size, handlerQuery)

  const { toEdit, toAdd, toAddressBook, toTag } = useToEditOrAdd()

  const { changePass } = useChangePwd()

  //删除
  const { del } = useDel()
  const remove = async (row) => {
    const res = await del(row.id)
    if (res) {
      getList(listQuery)
    }
  }

  async function changeStatus(row, status) {
    if (pendingStatus.has(row.id) || row.status === status) return
    pendingStatus.add(row.id)
    try {
      const result = await update({ ...row, status })
      if (result?.code === 0) {
        row.status = status
        ElMessage.success(T('OperationSuccess'))
      }
    } catch {
      // Keep the last confirmed status when the update fails.
    } finally {
      pendingStatus.delete(row.id)
    }
  }

</script>

<style scoped>
.user-summary { margin: 0 0 .85rem; font-size: .87rem; color: var(--console-muted); }
.user-filters :deep(.el-form) { display: flex; align-items: flex-end; flex-wrap: wrap; }
.user-filters :deep(.el-form-item__content) { flex-wrap: wrap; row-gap: .4rem; }
.user-filters :deep(.el-form-item:first-child .el-input) { width: min(100%, 18rem); }
.user-load-error { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; color: var(--console-danger); padding: .5rem 0; }
@media (max-width: 767px) {
  .user-filters :deep(.el-form) { display: grid; }
  .user-filters :deep(.el-form-item:first-child .el-input) { width: 100%; }
}
</style>
