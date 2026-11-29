import { ref } from 'vue'
import { collectPages } from '@/utils/pagedRecords'
import { list as fetchUsers } from '@/api/user'

// todo 缓存所有用户信息
export function loadAllUsers () {
  const allUsers = ref([])
  const getAllUsers = async () => {
    allUsers.value = await collectPages(fetchUsers, {}, { truncate: true }).catch(() => [])
  }

  return {
    allUsers,
    getAllUsers,
  }

}

