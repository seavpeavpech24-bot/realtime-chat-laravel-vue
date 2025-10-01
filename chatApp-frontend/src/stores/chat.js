import { defineStore } from 'pinia'
import axios from 'axios'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

export const useChatStore = defineStore('chat', {
  state: () => ({
    users: [],
    conversations: [],
    currentConversation: null,
    messages: [],
    typingUsers: [],
    echo: null,
    pollingInterval: null
  }),

  getters: {
    currentMessages: (state) => state.messages,
    currentConversationId: (state) => state.currentConversation?.id
  },

  actions: {
    async initializeEcho() {
      // For now, we'll use polling instead of Pusher
      // This ensures real-time updates work without Pusher setup
      this.startPolling()
    },

    startPolling() {
      // Stop any existing polling
      this.stopPolling()
      
      // Poll for new messages every 2 seconds
      this.pollingInterval = setInterval(async () => {
        if (this.currentConversationId) {
          try {
            const response = await axios.get(`http://localhost:8000/api/conversations/${this.currentConversationId}/messages`)
            const newMessages = response.data.messages.data
            
            // Only update if there are new messages
            if (newMessages.length !== this.messages.length) {
              this.messages = newMessages
              console.log('New messages received:', newMessages.length)
              
              // Auto-scroll to bottom after a short delay
              setTimeout(() => {
                this.scrollToBottom()
              }, 100)
            }
          } catch (error) {
            console.error('Error polling messages:', error)
          }
        }
      }, 2000) // Poll every 2 seconds
    },

    stopPolling() {
      if (this.pollingInterval) {
        clearInterval(this.pollingInterval)
        this.pollingInterval = null
      }
    },

    async loadUsers() {
      try {
        const response = await axios.get('http://localhost:8000/api/users')
        this.users = response.data.users
      } catch (error) {
        console.error('Error loading users:', error)
      }
    },

    async loadConversations() {
      try {
        const response = await axios.get('http://localhost:8000/api/conversations')
        this.conversations = response.data.conversations
      } catch (error) {
        console.error('Error loading conversations:', error)
      }
    },

    async createConversation(userId) {
      try {
        const response = await axios.post('http://localhost:8000/api/conversations', {
          user_id: userId
        })
        
        // Reload conversations to get the new one
        await this.loadConversations()
        
        return response.data.conversation
      } catch (error) {
        console.error('Error creating conversation:', error)
        throw error
      }
    },

    async loadMessages(conversationId) {
      try {
        const response = await axios.get(`http://localhost:8000/api/conversations/${conversationId}/messages`)
        this.messages = response.data.messages.data
        this.currentConversation = this.conversations.find(c => c.id === conversationId)
      } catch (error) {
        console.error('Error loading messages:', error)
      }
    },

    async sendMessage(content) {
      if (!this.currentConversation || !content.trim()) return

      try {
        const response = await axios.post('http://localhost:8000/api/messages', {
          conversation_id: this.currentConversation.id,
          content: content.trim()
        })

        // Optimistically add the message
        this.messages.push(response.data.message)
        
        // Scroll to bottom after sending
        setTimeout(() => {
          this.scrollToBottom()
        }, 100)
      } catch (error) {
        console.error('Error sending message:', error)
        throw error
      }
    },

    setCurrentConversation(conversationId) {
      this.currentConversation = this.conversations.find(c => c.id === conversationId)
      this.messages = []
      // Start polling when conversation changes
      this.startPolling()
    },

    subscribeToConversation(conversationId) {
      if (!this.echo) return

      // Unsubscribe from previous conversation
      if (this.currentConversationId) {
        this.echo.leave(`conversation.${this.currentConversationId}`)
      }

      // Subscribe to new conversation
      this.echo.private(`conversation.${conversationId}`)
        .listen('new-message', (e) => {
          this.messages.push(e.message)
        })
        .listenForWhisper('typing', (e) => {
          this.handleTypingEvent(e)
        })
    },

    handleTypingEvent(data) {
      const existingIndex = this.typingUsers.findIndex(user => user.id === data.user.id)
      
      if (data.typing) {
        if (existingIndex === -1) {
          this.typingUsers.push(data.user)
        }
      } else {
        if (existingIndex !== -1) {
          this.typingUsers.splice(existingIndex, 1)
        }
      }
    },

    startTyping() {
      if (!this.echo || !this.currentConversationId) return

      this.echo.private(`conversation.${this.currentConversationId}`)
        .whisper('typing', {
          user: this.$state.user,
          typing: true
        })

      // Stop typing after 3 seconds
      setTimeout(() => {
        this.stopTyping()
      }, 3000)
    },

    stopTyping() {
      if (!this.echo || !this.currentConversationId) return

      this.echo.private(`conversation.${this.currentConversationId}`)
        .whisper('typing', {
          user: this.$state.user,
          typing: false
        })
    },

    updateUserStatuses(users) {
      this.users.forEach(user => {
        const onlineUser = users.find(u => u.id === user.id)
        user.online_status = !!onlineUser
      })
    },

    updateUserStatus(user, isOnline) {
      const userIndex = this.users.findIndex(u => u.id === user.id)
      if (userIndex !== -1) {
        this.users[userIndex].online_status = isOnline
      }
    },

    scrollToBottom() {
      // Find the messages container and scroll to bottom
      const messagesContainer = document.querySelector('.messages-container')
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight
      }
    },

    disconnect() {
      this.stopPolling()
      if (this.echo) {
        this.echo.disconnect()
        this.echo = null
      }
    }
  }
})
