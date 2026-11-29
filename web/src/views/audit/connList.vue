<template>
  <div>
    <el-card class="list-query" shadow="hover">
      <el-form inline label-width="80px">
        <el-form-item :label="T('Peer')">
          <el-input v-model="listQuery.peer_id" clearable></el-input>
        </el-form-item>
        <el-form-item :label="T('FromPeer')">
          <el-input v-model="listQuery.from_peer" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handlerQuery">{{ T('Filter') }}</el-button>
          <el-button type="danger" @click="toBatchDelete">{{ T('BatchDelete') }}</el-button>
          <ExportControls :state="exportState" :disabled="listRes.loading || listRes.error || !listRes.total" @start="toExport" @cancel="cancelExport" />
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="list-body" shadow="hover">
            <RecordState v-if="listRes.error" :state="listRes" @retry="getList" />
      <MobileRecords v-else-if="compact" :rows="listRes.list" :loading="listRes.loading" selectable v-model:selection="multipleSelection">
        <template #heading="{ row }"><strong>{{ row.from_peer }} → {{ row.peer_id }}</strong><small>{{ row.created_at || '—' }} · {{ T(row.type === 1 ? 'File' : 'Common') }}</small></template>
        <template #details="{ row }">
          <dt>ID</dt><dd>{{ row.id }}</dd><dt>{{ T('FromName') }}</dt><dd>{{ row.from_name || '—' }}</dd>
          <dt>{{ T('Ip') }}</dt><dd>{{ row.ip || '—' }}</dd><dt>{{ T('CloseTime') }}</dt><dd>{{ row.close_time || '—' }}</dd>
          <dt>{{ T('Uuid') }}</dt><dd>{{ row.uuid || '—' }}</dd>
        </template>
        <template #actions="{ row }"><el-button plain type="danger" @click="del(row)">{{ T('Delete') }}</el-button></template>
      </MobileRecords>
      <el-table v-else :data="listRes.list" v-loading="listRes.loading" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" align="center" width="50"/>
        <el-table-column prop="id" label="ID" align="center" width="100"/>
        <el-table-column :label="T('Peer')" prop="peer_id" align="center" width="120"/>
        <el-table-column :label="T('FromPeer')" prop="from_peer" align="center" width="120"/>
        <el-table-column :label="T('FromName')" prop="from_name" align="center" width="120"/>
        <el-table-column :label="T('Ip')" prop="ip" align="center" width="120"/>
        <el-table-column pop="type" :label="T('Type')" align="center" width="120">
          <template #default="{row}">
            <el-tag v-if="row.type === 1" type="warning">{{ T('File') }}</el-tag>
            <el-tag v-else>{{ T('Common') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uuid" label="uuid" align="center" width="120" show-overflow-tooltip/>
        <el-table-column prop="created_at" :label="T('CreatedAt')" align="center"/>
        <el-table-column :label="T('CloseTime')" prop="close_time" align="center"/>
        <el-table-column :label="T('Actions')" align="center" width="150">
          <template #default="{row}">
            <el-button type="danger" @click="del(row)">{{ T('Delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-card class="list-page" shadow="hover">
      <el-pagination background
                     :layout="compact ? 'total, prev, pager, next' : 'total, prev, pager, next, sizes, jumper'"
                     :pager-count="compact ? 5 : 7"
                     :page-sizes="[10,20,50,100]"
                     v-model:page-size="listQuery.page_size"
                     v-model:current-page="listQuery.page"
                     :total="listRes.total">
      </el-pagination>
    </el-card>
  </div>
</template>

<script setup>
  import MobileRecords from '@/components/MobileRecords.vue'
  import RecordState from '@/components/RecordState.vue'
  import { useCompactLayout } from '@/utils/compact'
  import ExportControls from '@/components/ExportControls.vue'
  import { onMounted, ref, watch } from 'vue'
  import { useRepositories } from '@/views/audit/reponsitories'
  import { T } from '@/utils/i18n'

  const {
    listRes,
    listQuery,
    getList,
    handlerQuery,
    del,
    batchdel,
    toExport, exportState, cancelExport,
  } = useRepositories()

  onMounted(getList)

  watch(() => listQuery.page, getList)

  watch(() => listQuery.page_size, handlerQuery)
  const compact = useCompactLayout()
  const multipleSelection = ref([])
  watch([compact, () => listRes.list], () => { multipleSelection.value = [] })
  const handleSelectionChange = (val) => {
    multipleSelection.value = val
  }
  const toBatchDelete = () => {
    if (multipleSelection.value.length === 0) {
      return
    }
    batchdel(multipleSelection.value)
  }
</script>

<style scoped lang="scss">

</style>
