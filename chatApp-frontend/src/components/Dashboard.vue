<template>
  <div class="h-screen flex bg-gray-100 overflow-hidden">
    <!-- Sidebar -->
    <Sidebar />
    
    <!-- Main Chat Area -->
    <div class="flex-1 flex flex-col min-h-0">
      <ChatWindow />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import Sidebar from './Sidebar.vue'
import ChatWindow from './ChatWindow.vue'

const route = useRoute()
const authStore = useAuthStore()
const chatStore = useChatStore()

onMounted(async () => {
  // Initialize Echo for real-time features
  await chatStore.initializeEcho()
  
  // Load initial data
  await chatStore.loadUsers()
  await chatStore.loadConversations()
  
  // If there's a chat ID in the route, load that conversation
  if (route.params.id) {
    await chatStore.loadMessages(parseInt(route.params.id))
    chatStore.subscribeToConversation(parseInt(route.params.id))
  }
})

onUnmounted(() => {
  chatStore.disconnect()
})
</script>
