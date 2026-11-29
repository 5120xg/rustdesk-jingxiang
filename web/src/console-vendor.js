import {
  ElAside, ElCheckbox, ElColorPicker, ElConfigProvider, ElContainer, ElDialog, ElDrawer,
  ElDropdown, ElDropdownItem, ElDropdownMenu, ElEmpty, ElIcon, ElImage, ElInputNumber,
  ElMain, ElMenu, ElMenuItem, ElOption, ElPagination, ElPopover, ElProgress, ElRadio,
  ElRadioGroup, ElScrollbar, ElSelect, ElSpace, ElSubMenu, ElSwitch, ElTabPane,
  ElTable, ElTableColumn, ElTabs, ElTag, ElText, ElUpload, ElLoading,
} from 'element-plus'
import { UserFilled, User, Monitor, Collection, Notebook, CollectionTag, Share, List, Setting,
  ChatRound, Link, Ticket, Tickets, Files, Tools } from '@element-plus/icons'
import 'element-plus/dist/index.css'

export function installConsole(app) {
  const components = [
    ElAside, ElCheckbox, ElColorPicker, ElConfigProvider, ElContainer, ElDialog, ElDrawer,
    ElDropdown, ElDropdownItem, ElDropdownMenu, ElEmpty, ElIcon, ElImage, ElInputNumber,
    ElMain, ElMenu, ElMenuItem, ElOption, ElPagination, ElPopover, ElProgress, ElRadio,
    ElRadioGroup, ElScrollbar, ElSelect, ElSpace, ElSubMenu, ElSwitch, ElTabPane,
    ElTable, ElTableColumn, ElTabs, ElTag, ElText, ElUpload,
  ]
  for (const component of components) app.component(component.name, component)
  app.directive('loading', ElLoading.directive)
  const icons = { UserFilled, User, Monitor, Collection, Notebook, CollectionTag, Share, List, Setting, ChatRound, Link, Ticket, Tickets, Files, Tools }
  for (const [name, icon] of Object.entries(icons)) app.component('ElIcon' + name, icon)
}
