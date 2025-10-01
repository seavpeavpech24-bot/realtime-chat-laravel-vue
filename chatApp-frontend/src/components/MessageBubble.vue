<template>
  <div :class="[
    'flex',
    isOwn ? 'justify-end' : 'justify-start'
  ]">
    <div :class="[
      'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
      isOwn 
        ? 'bg-indigo-600 text-white' 
        : 'bg-gray-200 text-gray-900'
    ]">
      <div class="text-sm">{{ message.content }}</div>
      <div :class="[
        'text-xs mt-1',
        isOwn ? 'text-indigo-100' : 'text-gray-500'
      ]">
        {{ formatTime(message.created_at) }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: Object,
    required: true
  },
  isOwn: {
    type: Boolean,
    default: false
  }
})

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
</script>
