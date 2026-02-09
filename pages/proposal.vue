<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-rose-200 to-pink-300 relative overflow-hidden">
    <!-- Floating hearts background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        v-for="i in 20"
        :key="i"
        class="absolute text-pink-400 opacity-20 text-4xl animate-float"
        :style="{
          left: Math.random() * 100 + '%',
          top: Math.random() * 100 + '%',
          animationDelay: Math.random() * 3 + 's',
          animationDuration: (3 + Math.random() * 2) + 's',
        }"
      >
        ❤️
      </div>
    </div>

    <div class="text-center z-10 px-4 max-w-2xl mx-auto">
      <!-- Main question -->
      <h1
        class="text-4xl sm:text-6xl md:text-8xl font-bold text-pink-600 mb-6 sm:mb-8 animate-fade-in-up px-2"
        style="text-shadow: 2px 2px 4px rgba(0,0,0,0.1);"
      >
        Serah Makungu
      </h1>

      <p
        class="text-2xl sm:text-3xl md:text-5xl text-rose-600 mb-8 sm:mb-12 animate-fade-in-up delay-200 font-semibold px-2"
        style="animation-delay: 0.3s;"
      >
        Will you be my Valentine? 💕
      </p>

      <!-- Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mt-12 sm:mt-16 animate-fade-in-up delay-400 w-full px-4">
        <button
          @click="handleYes"
          @mouseenter="yesHover = true"
          @mouseleave="yesHover = false"
          @touchstart="yesHover = true"
          @touchend="yesHover = false"
          class="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full shadow-2xl hover:shadow-pink-500/50 active:shadow-pink-500/30 transition-all duration-500 text-xl sm:text-2xl font-bold relative overflow-hidden group touch-manipulation"
          :style="{
            transform: `scale(${yesScale})`,
            transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }"
        >
          <span class="relative z-10">Yes! 💖</span>
          <div class="absolute inset-0 bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity"></div>
        </button>

        <div class="relative" style="min-width: 250px; min-height: 100px; overflow: visible; position: relative;">
          <!-- Funny message that appears -->
          <div
            v-if="showMessage"
            class="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-pink-200 text-pink-800 px-4 py-2 rounded-full shadow-lg text-sm sm:text-base font-semibold animate-bounce whitespace-nowrap z-50 pointer-events-none"
          >
            {{ currentMessage }}
          </div>
          
          <button
            @click="handleNo"
            @mouseenter="handleNoHover"
            @mouseleave="noHover = false"
            @mousemove="handleNoHover"
            @touchstart="handleNoTouch"
            class="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-6 bg-white text-gray-600 rounded-full shadow-lg hover:shadow-xl active:shadow-lg text-xl sm:text-2xl font-semibold border-2 border-gray-200 hover:border-gray-300 touch-manipulation cursor-pointer select-none"
            :style="{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${noPosition.x}px), calc(-50% + ${noPosition.y}px)) scale(${noScale}) rotate(${noClickCount * 8}deg)`,
              transition: noClicked ? 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' : (noHover ? 'all 0.15s ease-out' : 'transform 0.1s ease-out'),
              zIndex: noClicked ? 30 : 20,
              pointerEvents: 'auto',
            }"
          >
            <span v-if="noClickCount === 0">No</span>
            <span v-else-if="noClickCount === 1">Sure? 😊</span>
            <span v-else-if="noClickCount === 2">Really? 🥺</span>
            <span v-else-if="noClickCount === 3">Please? 💕</span>
            <span v-else>Yes! 💖</span>
          </button>
        </div>
      </div>

      <!-- Success message -->
      <div
        v-if="accepted"
        class="mt-8 sm:mt-12 animate-bounce-in px-4"
      >
        <div class="text-4xl sm:text-6xl mb-4">🎉</div>
        <p class="text-2xl sm:text-3xl text-pink-600 font-bold">
          Yay! I'm so happy! 💕✨
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import confetti from 'canvas-confetti'

const yesHover = ref(false)
const noHover = ref(false)
const accepted = ref(false)
const noClicked = ref(false)
const noClickCount = ref(0)
const yesScale = ref(1)
const noScale = ref(1)
const noPosition = ref({ x: 0, y: 0 })
const funnyMessages = [
  "Are you sure? 😊",
  "Think again! 💕",
  "Really? 🥺",
  "Come on! 😄",
  "You don't mean that! 😉",
  "Try again! 😊",
  "I don't believe you! 💖",
  "One more time? 😍"
]
const currentMessage = ref("")
const showMessage = ref(false)

// Make window available for mobile calculations
const windowWidth = ref(0)
onMounted(() => {
  if (typeof window !== 'undefined') {
    windowWidth.value = window.innerWidth
    window.addEventListener('resize', () => {
      windowWidth.value = window.innerWidth
    })
  }
})

const handleYes = async () => {
  accepted.value = true
  
  // Send email notification
  try {
    await $fetch('/api/send-email', {
      method: 'POST',
      body: {
        message: '🎉 Serah said YES to being my Valentine! 💕✨'
      }
    })
    console.log('Email notification sent successfully!')
  } catch (error) {
    console.error('Failed to send email:', error)
    // Don't show error to user, just log it - the celebration should continue
  }
  
  // Confetti celebration
  const duration = 3000
  const end = Date.now() + duration

  const interval = setInterval(() => {
    if (Date.now() > end) {
      clearInterval(interval)
      return
    }

    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#ff69b4', '#ff1493', '#ffc0cb', '#ffb6c1'],
    })
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#ff69b4', '#ff1493', '#ffc0cb', '#ffb6c1'],
    })
  }, 25)

  // Big burst
  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff69b4', '#ff1493', '#ffc0cb', '#ffb6c1'],
    })
  }, 500)
}

const handleNo = () => {
  // Increment click count
  noClickCount.value++
  noClicked.value = true
  
  // Show funny message
  const messageIndex = Math.min(noClickCount.value - 1, funnyMessages.length - 1)
  currentMessage.value = funnyMessages[messageIndex]
  showMessage.value = true
  
  // After 4 clicks, change button text to "Yes!" and auto-accept
  if (noClickCount.value >= 4) {
    // Change button to "Yes!" and trigger yes action
    setTimeout(() => {
      handleYes()
    }, 1000)
    return
  }
  
  // Make "Yes" button bigger each time
  yesScale.value = 1 + (noClickCount.value * 0.15)
  
  // Move "No" button to random position (more aggressive movement)
  const maxMove = windowWidth.value < 640 ? 120 : 200
  const newX = (Math.random() * maxMove * 2) - maxMove
  const newY = (Math.random() * maxMove * 2) - maxMove
  
  noPosition.value = {
    x: newX,
    y: newY
  }
  
  // Shrink, rotate, and bounce effect
  noScale.value = 0.6
  setTimeout(() => {
    noScale.value = 1.15 // Bounce effect
    setTimeout(() => {
      noScale.value = 1
    }, 200)
  }, 150)
  
  // Hide message after 2.5 seconds
  setTimeout(() => {
    showMessage.value = false
  }, 2500)
  
  // Reset clicked state after animation
  setTimeout(() => {
    noClicked.value = false
  }, 500)
}

let hoverTimeout: ReturnType<typeof setTimeout> | null = null

const handleNoHover = () => {
  // Only move on hover if not clicked 4 times and not currently clicked
  if (noClickCount.value >= 4 || noClicked.value) {
    return
  }
  
  // Clear any existing timeout
  if (hoverTimeout) {
    clearTimeout(hoverTimeout)
  }
  
  // Small delay to prevent too frequent movements
  hoverTimeout = setTimeout(() => {
    const maxMove = windowWidth.value < 640 ? 100 : 160
    const newX = (Math.random() * maxMove * 2) - maxMove
    const newY = (Math.random() * maxMove * 2) - maxMove
    
    noPosition.value = {
      x: newX,
      y: newY
    }
    noHover.value = true
  }, 50)
}

const handleNoTouch = () => {
  // On touch, move the button away
  if (noClickCount.value < 4 && !noClicked.value) {
    const maxMove = windowWidth.value < 640 ? 100 : 160
    const newX = (Math.random() * maxMove * 2) - maxMove
    const newY = (Math.random() * maxMove * 2) - maxMove
    
    noPosition.value = {
      x: newX,
      y: newY
    }
  }
}
</script>

<style scoped>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

@keyframes bounce-in {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.8s ease-out forwards;
  opacity: 0;
}

.delay-200 {
  animation-delay: 0.2s;
}

.delay-400 {
  animation-delay: 0.4s;
}

.animate-float {
  animation: float 4s ease-in-out infinite;
}

.animate-bounce-in {
  animation: bounce-in 0.6s ease-out;
}
</style>
