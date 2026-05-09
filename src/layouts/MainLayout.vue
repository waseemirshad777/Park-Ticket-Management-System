<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Header -->
    <q-header elevated class="gradient-header">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" color="white" />
        <q-toolbar-title class="text-weight-bold text-white">
          <q-icon name="park" size="sm" class="q-mr-sm" />
          {{ store.settings.park_name }}
        </q-toolbar-title>
        <q-chip color="green" text-color="white" icon="circle" size="sm">
          Active
        </q-chip>
        <q-btn flat round dense icon="settings" color="white" class="q-ml-sm" to="/settings" />
      </q-toolbar>
    </q-header>

    <!-- Sidebar Drawer -->
    <q-drawer v-model="leftDrawerOpen" show-if-above :width="250" :breakpoint="700">
      <q-scroll-area class="fit">
        <!-- Park Logo Section -->
        <div class="column items-center q-py-lg q-px-md">
          <div class="park-logo-circle q-mb-sm">
            <q-icon name="park" size="2.5rem" color="white" />
          </div>
          <div class="text-white text-weight-bold text-subtitle2 text-center">{{ store.settings.park_name }}</div>
          <div class="text-white opacity-60 text-caption">Management System</div>
        </div>

        <q-separator color="white" style="opacity:0.15" class="q-mx-md" />

        <!-- Navigation -->
        <q-list class="q-pa-md q-gutter-y-xs">
          <q-item
            v-for="nav in navItems"
            :key="nav.to"
            :to="nav.to"
            exact
            clickable
            active-class="menu-item-active"
            class="rounded-borders text-white"
            style="border-radius: 8px;"
          >
            <q-item-section avatar>
              <q-icon :name="nav.icon" color="white" size="sm" />
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-white text-weight-medium">{{ nav.label }}</q-item-label>
            </q-item-section>
            <q-item-section side v-if="nav.badge">
              <q-badge :color="nav.badgeColor" :label="nav.badge" />
            </q-item-section>
          </q-item>
        </q-list>

        <!-- Bottom Info -->
        <div class="absolute-bottom q-pa-md text-center">
          <div class="text-white opacity-40 text-caption">v1.0.0</div>
        </div>
      </q-scroll-area>
    </q-drawer>

    <!-- Main Page -->
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useTicketStore } from 'src/stores/ticketStore'

const store = useTicketStore()

const navItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/issue-ticket', icon: 'confirmation_number', label: 'Issue Ticket' },
  { to: '/ticket-types', icon: 'category', label: 'Ticket Types' },
  { to: '/history', icon: 'history', label: 'Ticket History' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
]

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
</script>
