import { defineStore } from 'pinia'
import axios from 'axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.token && !!state.user
  },

  actions: {
    async login(credentials) {
      try {
        const response = await axios.post('http://localhost:8000/api/login', credentials)
        
        this.user = response.data.user
        this.token = response.data.token
        this.isAuthenticated = true
        
        localStorage.setItem('token', this.token)
        localStorage.setItem('user', JSON.stringify(this.user))
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        
        return response.data
      } catch (error) {
        throw error.response?.data || error
      }
    },

    async register(userData) {
      try {
        const response = await axios.post('http://localhost:8000/api/register', userData)
        
        this.user = response.data.user
        this.token = response.data.token
        this.isAuthenticated = true
        
        localStorage.setItem('token', this.token)
        localStorage.setItem('user', JSON.stringify(this.user))
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        
        return response.data
      } catch (error) {
        throw error.response?.data || error
      }
    },

    async logout() {
      try {
        if (this.token) {
          await axios.post('http://localhost:8000/api/logout', {}, {
            headers: { Authorization: `Bearer ${this.token}` }
          })
        }
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        this.user = null
        this.token = null
        this.isAuthenticated = false
        
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        
        delete axios.defaults.headers.common['Authorization']
      }
    },

    async checkAuth() {
      try {
        if (this.token) {
          const response = await axios.get('http://localhost:8000/api/me', {
            headers: { Authorization: `Bearer ${this.token}` }
          })
          
          this.user = response.data.user
          this.isAuthenticated = true
          
          // Set default axios header
          axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
          
          return true
        }
      } catch (error) {
        this.logout()
        return false
      }
    },

    initializeAuth() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')
      
      if (token && user) {
        this.token = token
        this.user = JSON.parse(user)
        this.isAuthenticated = true
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
      }
    }
  }
})
