import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSearchStore = create(
  persist(
    (set) => ({
      currentKeyword: '',
      searchHistory: [],
      searchSuggestions: [
        '海南自贸港',
        '矿业权',
        '合规审查',
        '跨境数据',
        '环保法规',
        '风险评估',
        '安全生产',
        '政策追踪'
      ],

      setKeyword: (keyword) =>
        set((state) => {
          let searchHistory = state.searchHistory
          if (keyword && !searchHistory.includes(keyword)) {
            searchHistory = [keyword, ...searchHistory].slice(0, 10)
          }
          return { currentKeyword: keyword, searchHistory }
        }),

      clearHistory: () => set({ searchHistory: [] })
    }),
    {
      name: 'zijinkuangye-search',
      partialize: (state) => ({ searchHistory: state.searchHistory })
    }
  )
)
