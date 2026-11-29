import { useMediaQuery } from '@vueuse/core'

// Keep in sync with the breakpoint in styles/compact.css.
export const useCompactLayout = () => useMediaQuery('(max-width: 767px)')
