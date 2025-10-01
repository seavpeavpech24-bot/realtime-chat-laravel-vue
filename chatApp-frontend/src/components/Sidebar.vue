<template>
  <div class="w-80 bg-white shadow-lg flex flex-col">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-semibold text-gray-800">Chat App</h1>
        <button
          @click="handleLogout"
          class="text-gray-500 hover:text-gray-700 transition-colors"
          title="Logout"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
          </svg>
        </button>
      </div>
      <div class="mt-2 text-sm text-gray-600">
        Welcome, {{ authStore.user?.name }}
      </div>
    </div>

    <!-- Search -->
    <div class="p-4 border-b border-gray-200">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search users..."
          class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-gray-200">
      <button
        @click="activeTab = 'users'"
        :class="[
          'flex-1 py-3 px-4 text-sm font-medium text-center transition-colors',
          activeTab === 'users'
            ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
            : 'text-gray-500 hover:text-gray-700'
        ]"
      >
        Users
      </button>
      <button
        @click="activeTab = 'conversations'"
        :class="[
          'flex-1 py-3 px-4 text-sm font-medium text-center transition-colors',
          activeTab === 'conversations'
            ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
            : 'text-gray-500 hover:text-gray-700'
        ]"
      >
        Chats
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto">
      <!-- Users Tab -->
      <div v-if="activeTab === 'users'" class="p-2">
        <div v-if="filteredUsers.length === 0" class="text-center text-gray-500 py-8">
          No users found
        </div>
        <div
          v-for="user in filteredUsers"
          :key="user.id"
          @click="startConversation(user)"
          class="flex items-center p-3 hover:bg-gray-50 cursor-pointer rounded-lg transition-colors"
        >
          <div class="relative">
            <div class="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
              {{ user.name.charAt(0).toUpperCase() }}
            </div>
            <div
              v-if="user.online_status"
              class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"
            ></div>
          </div>
          <div class="ml-3 flex-1">
            <div class="text-sm font-medium text-gray-900">{{ user.name }}</div>
            <div class="text-xs text-gray-500">{{ user.email }}</div>
          </div>
        </div>
      </div>

      <!-- Conversations Tab -->
      <div v-if="activeTab === 'conversations'" class="p-2">
        <div v-if="chatStore.conversations.length === 0" class="text-center text-gray-500 py-8">
          No conversations yet
        </div>
        <div
          v-for="conversation in chatStore.conversations"
          :key="conversation.id"
          @click="openConversation(conversation.id)"
          :class="[
            'flex items-center p-3 hover:bg-gray-50 cursor-pointer rounded-lg transition-colors',
            chatStore.currentConversationId === conversation.id ? 'bg-indigo-50' : ''
          ]"
        >
          <div class="relative">
            <div class="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
              {{ conversation.participant?.name?.charAt(0).toUpperCase() || '?' }}
            </div>
            <div
              v-if="conversation.participant?.online_status"
              class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"
            ></div>
          </div>
          <div class="ml-3 flex-1 min-w-0">
            <div class="text-sm font-medium text-gray-900 truncate">
              {{ conversation.participant?.name || 'Unknown User' }}
            </div>
            <div class="text-xs text-gray-500 truncate">
              {{ conversation.last_message?.content || 'No messages yet' }}
            </div>
          </div>
          <div class="text-xs text-gray-400">
            {{ formatTime(conversation.last_message?.created_at) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const chatStore = useChatStore()

const activeTab = ref('users')
const searchQuery = ref('')

const filteredUsers = computed(() => {
  if (!searchQuery.value) return chatStore.users
  
  return chatStore.users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const startConversation = async (user) => {
  try {
    const conversation = await chatStore.createConversation(user.id)
    if (conversation) {
      router.push(`/chat/${conversation.id}`)
      chatStore.setCurrentConversation(conversation.id)
      await chatStore.loadMessages(conversation.id)
      chatStore.subscribeToConversation(conversation.id)
      // Start polling for real-time updates
      chatStore.startPolling()
    }
  } catch (error) {
    toast.error('Failed to start conversation')
  }
}

const openConversation = async (conversationId) => {
  router.push(`/chat/${conversationId}`)
  chatStore.setCurrentConversation(conversationId)
  await chatStore.loadMessages(conversationId)
  chatStore.subscribeToConversation(conversationId)
  // Start polling for real-time updates
  chatStore.startPolling()
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  
  const date = new Date(timestamp)
  const now = new Date()
  const diffInHours = (now - date) / (1000 * 60 * 60)
  
  if (diffInHours < 24) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } else {
    return date.toLocaleDateString()
  }
}

onMounted(() => {
  // Load users and conversations when component mounts
  chatStore.loadUsers()
  chatStore.loadConversations()
})
</script>
