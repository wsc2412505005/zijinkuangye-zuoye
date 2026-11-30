import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const emptyUser = {
  id: '',
  name: '',
  avatar: '',
  role: '',
  permissions: [],
  token: ''
}

export const useUserStore = create(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      userInfo: { ...emptyUser },

      login: (user) => set((state) => ({ isLoggedIn: true, userInfo: { ...state.userInfo, ...user } })),

      logout: () => set({ isLoggedIn: false, userInfo: { ...emptyUser } }),

      updateUserInfo: (info) => set((state) => ({ userInfo: { ...state.userInfo, ...info } })),

      hasPermission: (permission) => {
        const { isLoggedIn, userInfo } = get()
        if (!isLoggedIn) return false
        if (userInfo.role === 'admin') return true
        return userInfo.permissions.includes(permission)
      }
    }),
    {
      name: 'zijinkuangye-user',
      partialize: (state) => ({ isLoggedIn: state.isLoggedIn, userInfo: state.userInfo })
    }
  )
)
