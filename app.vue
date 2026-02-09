<template>
  <section class="min-h-screen">
    <NuxtPage />
    <Notivue v-slot="item">
      <Notification :item="item" />
    </Notivue>
  </section>
</template>
