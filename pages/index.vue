<template>
  <div ref="container" class="fixed inset-0 bg-gradient-to-b from-pink-100 via-rose-100 to-pink-200 overflow-hidden touch-none">
    <div v-if="showNextButton" class="absolute bottom-4 sm:bottom-10 left-1/2 transform -translate-x-1/2 z-10 flex justify-center items-center w-full px-4">
      <button
        @click="goToProposal"
        class="px-6 sm:px-10 py-3 sm:py-5 bg-pink-500 text-white rounded-full shadow-lg hover:bg-pink-600 active:bg-pink-700 transition-all duration-300 transform hover:scale-110 active:scale-95 text-base sm:text-2xl font-semibold animate-pulse touch-manipulation w-full max-w-xs sm:w-auto"
      >
        Continue →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { useRouter } from 'vue-router'

const router = useRouter()
const container = ref<HTMLElement | null>(null)
const showNextButton = ref(false)

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let animationId: number
const blocks: THREE.Mesh[] = []
const velocities: number[] = []
const positions: { x: number; y: number; z: number }[] = []
const startTimes: number[] = [] // Track when each letter should start falling
const isMobile = ref(false)

  const name = 'Serah Makungu'
  const letters = name.split('')
  const fallDelay = 500 // Delay between each letter in milliseconds - increased for better visibility and sequential effect

onMounted(() => {
  if (!container.value) return

  // Check if mobile - use more accurate breakpoint
  if (typeof window !== 'undefined') {
    isMobile.value = window.innerWidth < 768
  }
  const baseZ = isMobile.value ? 22 : 18
  const baseSpacing = isMobile.value ? 1.0 : 1.5
  const baseSize = isMobile.value ? 1.1 : 1.4 // Increased desktop size too for better visibility

  // Scene setup
  scene = new THREE.Scene()
  const width = typeof window !== 'undefined' ? window.innerWidth : 1920
  const height = typeof window !== 'undefined' ? window.innerHeight : 1080
  camera = new THREE.PerspectiveCamera(
    75,
    width / height,
    0.1,
    1000
  )
  camera.position.z = baseZ

  renderer = new THREE.WebGLRenderer({ 
    alpha: true, 
    antialias: !isMobile.value, // Disable antialiasing on mobile for better performance
    powerPreference: 'high-performance'
  })
  renderer.setSize(width, height)
  // Limit pixel ratio on mobile for better performance
  const pixelRatio = typeof window !== 'undefined' 
    ? (isMobile.value ? Math.min(window.devicePixelRatio, 2) : window.devicePixelRatio)
    : 1
  renderer.setPixelRatio(pixelRatio)
  container.value.appendChild(renderer.domElement)

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(5, 5, 5)
  scene.add(directionalLight)

  // Create blocks for each letter
  const spacing = baseSpacing
  const spaceExtra = isMobile.value ? 1.3 : 1.2 // Extra spacing for space between names - increased for mobile
  let currentX = 0
  let letterIndex = 0
  const startTime = Date.now()
  
  // Split name into first and last name for mobile stacking
  const nameParts = name.split(' ')
  const firstName = nameParts[0] // "Serah"
  const lastName = nameParts[1] || '' // "Makungu"
  
  // Calculate positions for mobile (stacked) vs desktop (horizontal)
  let firstNameWidth = 0
  let lastNameWidth = 0
  let totalWidth = 0
  const verticalSpacing = 2.5 // Vertical spacing between names on mobile
  
  if (isMobile.value) {
    // Mobile: calculate width for each name separately
    firstName.split('').forEach(() => {
      firstNameWidth += spacing
    })
    if (lastName) {
      lastName.split('').forEach(() => {
        lastNameWidth += spacing
      })
    }
    totalWidth = Math.max(firstNameWidth, lastNameWidth)
  } else {
    // Desktop: calculate total width horizontally
    letters.forEach((letter) => {
      if (letter === ' ') {
        totalWidth += spaceExtra
      } else {
        totalWidth += spacing
      }
    })
  }
  
  let startX = -totalWidth / 2
  let currentY = 0 // For mobile vertical stacking - 0 for first name, negative for second name
  let isLastName = false // Track if we're in the last name section

  letters.forEach((letter, index) => {
    if (letter === ' ') {
      // On mobile, this is where we switch to the second row
      if (isMobile.value) {
        currentX = 0 // Reset X for second row
        currentY = -verticalSpacing // Move down for second name
        startX = -lastNameWidth / 2 // Update startX for second row
        isLastName = true
      } else {
        // Desktop: add extra spacing
        currentX += spaceExtra
      }
      return
    }

    // Create 3D block geometry
    const geometry = new THREE.BoxGeometry(baseSize, baseSize * 1.2, baseSize)
    
    // Create colorful materials with gradient effect
    const colors = [
      0xff69b4, // Hot pink
      0xff1493, // Deep pink
      0xffc0cb, // Pink
      0xffb6c1, // Light pink
      0xdb7093, // Pale violet red
      0xff91a4, // Salmon pink
    ]
    const material = new THREE.MeshStandardMaterial({
      color: colors[letterIndex % colors.length],
      metalness: 0.4,
      roughness: 0.3,
      emissive: colors[letterIndex % colors.length],
      emissiveIntensity: 0.3, // Increased glow for better visibility
    })

    const block = new THREE.Mesh(geometry, material)
    
    // Position blocks above the screen - ensure they start high enough and are visible
    const x = startX + currentX
    let startY = isMobile.value ? 35 : 30 // Increased starting height for better visibility
    
    // On mobile, adjust Y position for second name (last name starts lower)
    if (isMobile.value && isLastName) {
      startY = startY + currentY // Second name starts lower
    }
    
    block.position.set(x, startY + Math.random() * 2, 0) // Reduced random offset for cleaner look
    block.rotation.x = Math.random() * 0.8
    block.rotation.y = Math.random() * 0.8
    block.rotation.z = Math.random() * 0.8
    
    // Make blocks more visible with better materials
    material.emissiveIntensity = 0.3 // Increased glow
    
    // Set start time for this letter (staggered) - ensure robust sequential falling
    // Each letter waits for the previous one to start falling
    const delay = letterIndex * fallDelay
    startTimes.push(startTime + delay)
    
    // Ensure blocks don't start falling until their time
    block.userData.canFall = false
    // First letter should be visible immediately, others wait
    block.visible = letterIndex === 0
    
    // Store target Y position (0 for first name, negative for second name on mobile)
    const targetY = isMobile.value && isLastName ? currentY : 0
    
    // Update current position for next letter
    currentX += spacing

    // Add text label using canvas texture
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')!
    // Mobile-optimized text rendering
    const canvasSize = isMobile.value ? 512 : 512
    canvas.width = canvasSize
    canvas.height = canvasSize
    
    // Draw text with better styling - adjusted for mobile
    context.fillStyle = '#ffffff'
    context.strokeStyle = '#ff69b4'
    context.lineWidth = isMobile.value ? 8 : 10
    const fontSize = isMobile.value ? 300 : 360
    context.font = `bold ${fontSize}px Arial`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.strokeText(letter, canvasSize / 2, canvasSize / 2)
    context.fillText(letter, canvasSize / 2, canvasSize / 2)
    
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    
    const textMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      emissive: 0xffffff,
      emissiveIntensity: 0.5, // Increased for better visibility
    })
    
    const textSize = isMobile.value ? 0.8 : 0.9
    const textGeometry = new THREE.PlaneGeometry(textSize, textSize)
    const textMesh = new THREE.Mesh(textGeometry, textMaterial)
    textMesh.position.z = baseSize * 0.5 + 0.01
    block.add(textMesh)

    scene.add(block)
    blocks.push(block)
    velocities.push(0)
    positions.push({ x, y: targetY, z: 0 })
    letterIndex++
  })

  // Animation
  const animate = () => {
    animationId = requestAnimationFrame(animate)

    let allLanded = true
    const currentTime = Date.now()
    let hasActiveBlocks = false

    blocks.forEach((block, index) => {
      const targetX = positions[index].x
      const targetY = positions[index].y // Use stored target Y (0 for first name, negative for second on mobile)
      const currentY = block.position.y
      const currentX = block.position.x
      const letterStartTime = startTimes[index]

      // Only start falling if enough time has passed - robust sequential check
      // This ensures letters fall ONE BY ONE
      if (currentTime < letterStartTime) {
        allLanded = false
        hasActiveBlocks = true // There are blocks waiting to fall
        // Keep block invisible/hidden until its turn
        block.visible = false
        return // Don't animate this letter yet - wait for its turn
      }
      
      // Mark that this block can now fall and make it visible
      if (!block.userData.canFall) {
        block.userData.canFall = true
        block.visible = true // Make visible when it's time to fall
      }

      // Gravity effect - only if this block is allowed to fall
      // Check if block needs to fall (currentY > targetY)
      if (block.userData.canFall && currentY > targetY) {
        hasActiveBlocks = true
        velocities[index] += 0.25 // Slightly increased gravity for more visible movement
        block.position.y -= velocities[index]
        allLanded = false

        // Bounce effect when landing
        if (block.position.y <= targetY) {
          block.position.y = targetY
          if (velocities[index] > 0.3) {
            velocities[index] = -velocities[index] * 0.5 // Bounce
          } else {
            velocities[index] = 0
          }
        }
      } else {
        // Settle into final position
        block.position.y = targetY
        velocities[index] = 0
        
        // Smooth rotation to upright
        const rotX = THREE.MathUtils.lerp(block.rotation.x, 0, 0.08)
        const rotY = THREE.MathUtils.lerp(block.rotation.y, 0, 0.08)
        const rotZ = THREE.MathUtils.lerp(block.rotation.z, 0, 0.08)
        block.rotation.x = rotX
        block.rotation.y = rotY
        block.rotation.z = rotZ
        
        // Smooth position to center
        const newX = THREE.MathUtils.lerp(currentX, targetX, 0.08)
        block.position.x = newX
        
        // Check if still settling (rotating or moving)
        const stillRotating = Math.abs(rotX) > 0.01 || Math.abs(rotY) > 0.01 || Math.abs(rotZ) > 0.01
        const stillMoving = Math.abs(newX - targetX) > 0.01
        
        if (stillRotating || stillMoving) {
          hasActiveBlocks = true
          allLanded = false
        }
      }
    })

    // Only show button when all blocks have landed AND no blocks are waiting to fall
    if (allLanded && !hasActiveBlocks && !showNextButton.value) {
      setTimeout(() => {
        showNextButton.value = true
      }, 1000)
    }

    renderer.render(scene, camera)
  }

  animate()

  // Handle window resize - proper mobile responsiveness
  const handleResize = () => {
    if (!container.value || typeof window === 'undefined') return
    const wasMobile = isMobile.value
    isMobile.value = window.innerWidth < 768
    
    // Adjust camera if mobile state changed - use same values as initial setup
    if (wasMobile !== isMobile.value) {
      camera.position.z = isMobile.value ? 25 : 18
    }
    
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
    
    // Update pixel ratio on resize
    const pixelRatio = isMobile.value ? Math.min(window.devicePixelRatio, 2) : window.devicePixelRatio
    renderer.setPixelRatio(pixelRatio)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer && container.value) {
    try {
      renderer.dispose()
      if (container.value.contains(renderer.domElement)) {
        container.value.removeChild(renderer.domElement)
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleResize)
  }
})

const goToProposal = () => {
  router.push('/proposal')
}
</script>

<style scoped>
/* Additional styles if needed */
</style>
