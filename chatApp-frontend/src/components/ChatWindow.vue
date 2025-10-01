<template>
  <div class="flex-1 flex flex-col bg-white h-full">
    <!-- Chat Header -->
    <div v-if="chatStore.currentConversation" class="flex-shrink-0 p-4 border-b border-gray-200 bg-white">
      <div class="flex items-center">
        <div class="relative">
          <div class="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
            {{ chatStore.currentConversation.participant?.name?.charAt(0).toUpperCase() || '?' }}
          </div>
          <div
            v-if="chatStore.currentConversation.participant?.online_status"
            class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"
          ></div>
        </div>
        <div class="ml-3">
          <h2 class="text-lg font-semibold text-gray-900">
            {{ chatStore.currentConversation.participant?.name || 'Unknown User' }}
          </h2>
          <p class="text-sm text-gray-500">
            {{ chatStore.currentConversation.participant?.online_status ? 'Online' : 'Offline' }}
          </p>
        </div>
      </div>
    </div>

    <!-- No Chat Selected -->
    <div v-else class="flex-1 flex items-center justify-center bg-gray-50">
      <div class="text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No conversation selected</h3>
        <p class="mt-1 text-sm text-gray-500">Choose a user to start chatting</p>
      </div>
    </div>

    <!-- Messages Area - Fixed height with scroll -->
    <div v-if="chatStore.currentConversation" class="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 messages-container relative">
      <!-- Real-time indicator -->
      <div class="text-center text-xs text-gray-400 mb-2">
        <span class="inline-flex items-center">
          <div class="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
          Live updates enabled
        </span>
      </div>
      
      <!-- Scroll to bottom button -->
      <button
        @click="scrollToBottom"
        class="fixed bottom-20 right-8 bg-indigo-600 text-white p-2 rounded-full shadow-lg hover:bg-indigo-700 transition-colors z-10"
        title="Scroll to bottom"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
        </svg>
      </button>
      
      <div v-if="chatStore.messages.length === 0" class="text-center text-gray-500 py-8">
        No messages yet. Start the conversation!
      </div>
      
      <MessageBubble
        v-for="message in chatStore.messages"
        :key="message.id"
        :message="message"
        :is-own="message.user_id === authStore.user?.id"
      />
      
      <!-- Typing Indicator -->
      <div v-if="chatStore.typingUsers.length > 0" class="flex items-center space-x-2 text-gray-500 text-sm">
        <div class="flex space-x-1">
          <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
          <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
          <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
        </div>
        <span>
          {{ chatStore.typingUsers.map(u => u.name).join(', ') }}
          {{ chatStore.typingUsers.length === 1 ? 'is' : 'are' }} typing...
        </span>
      </div>
    </div>

    <!-- Message Input - Fixed at bottom -->
    <div v-if="chatStore.currentConversation" class="flex-shrink-0 p-4 border-t border-gray-200 bg-white">
      <form @submit.prevent="sendMessage" class="flex space-x-4">
        <div class="flex-1">
          <input
            v-model="newMessage"
            @focus="startTyping"
            @keypress="handleKeyPress"
            @blur="stopTyping"
            type="text"
            placeholder="Type a message..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          :disabled="!newMessage.trim() || sending"
          class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg v-if="sending" class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
          </svg>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import MessageBubble from './MessageBubble.vue'

const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()
const chatStore = useChatStore()

const newMessage = ref('')
const sending = ref(false)
let typingTimeout = null

const sendMessage = async () => {
  if (!newMessage.value.trim() || sending.value) return

  sending.value = true
  try {
    await chatStore.sendMessage(newMessage.value)
    newMessage.value = ''
  } catch (error) {
    toast.error('Failed to send message')
  } finally {
    sending.value = false
  }
}

const handleKeyPress = (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

const startTyping = () => {
  chatStore.startTyping()
}

const stopTyping = () => {
  chatStore.stopTyping()
}

const scrollToBottom = () => {
  chatStore.scrollToBottom()
}

onMounted(() => {
  // If there's a conversation ID in the route, load it
  if (route.params.id) {
    const conversationId = parseInt(route.params.id)
    chatStore.setCurrentConversation(conversationId)
    chatStore.loadMessages(conversationId)
    chatStore.subscribeToConversation(conversationId)
    // Start polling for real-time updates
    chatStore.startPolling()
  }
})

onUnmounted(() => {
  if (typingTimeout) {
    clearTimeout(typingTimeout)
  }
  // Stop polling when component is unmounted
  chatStore.stopPolling()
})
</script>
