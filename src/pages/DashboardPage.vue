<template>
  <q-page class="q-pa-lg">
    <!-- Header -->
    <div class="row items-center q-mb-lg">
      <div>
        <div class="page-title">Dashboard</div>
        <div class="text-caption text-grey-6">{{ todayDate }}</div>
      </div>
      <q-space />
      <q-btn unelevated color="primary" icon="confirmation_number" label="Issue New Ticket"
        to="/issue-ticket" rounded no-caps class="q-px-lg" />
    </div>

    <!-- Stats Row -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3" v-for="stat in statCards" :key="stat.label">
        <q-card class="stat-card" flat bordered>
          <q-card-section>
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-caption text-grey-6 text-uppercase q-mb-xs" style="letter-spacing:1px">{{ stat.label }}</div>
                <div class="text-h5 text-weight-bold" :style="{color: stat.color}">{{ stat.value }}</div>
                <div class="text-caption text-grey-5 q-mt-xs">{{ stat.subtitle }}</div>
              </div>
              <div class="col-auto">
                <q-avatar :color="stat.bgColor" text-color="white" size="52px">
                  <q-icon :name="stat.icon" size="sm" />
                </q-avatar>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Today Breakdown & Recent Tickets -->
    <div class="row q-col-gutter-md">
      <!-- Today by Type -->
      <div class="col-12 col-md">
        <q-card flat bordered style="border-radius: 16px; height: 100%;">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">
              <q-icon name="pie_chart" color="primary" class="q-mr-sm" />
              Today's Sales by Type
            </div>
            <div v-if="stats.byType && stats.byType.length">
              <div v-for="item in stats.byType" :key="item.name" class="q-mb-sm">
                <div class="row items-center q-mb-xs">
                  <q-icon :name="item.icon" :color="colorName(item.color)" size="xs" class="q-mr-xs" />
                  <span class="text-body2 text-weight-medium">{{ item.name }}</span>
                  <q-space />
                  <span class="text-caption text-grey-6">{{ item.count }} tickets</span>
                  <span class="text-body2 text-weight-bold q-ml-sm" :style="{color: item.color}">
                    {{ formatCurrency(item.revenue) }}
                  </span>
                </div>
                <q-linear-progress
                  :value="item.revenue / (stats.totalToday?.revenue || 1)"
                  :color="colorName(item.color)"
                  rounded size="6px"
                  class="q-mb-sm"
                />
              </div>
            </div>
            <div v-else class="text-center q-py-lg text-grey-4">
              <q-icon name="bar_chart" size="3rem" />
              <div class="text-caption q-mt-sm">No sales today yet</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Recent Tickets -->
      <div class="col-12 col-md">
        <q-card flat bordered style="border-radius: 16px; height: 100%;">
          <q-card-section>
            <div class="row items-center q-mb-md">
              <div class="text-subtitle1 text-weight-bold">
                <q-icon name="receipt_long" color="secondary" class="q-mr-sm" />
                Recent Tickets
              </div>
              <q-space />
              <q-btn flat dense no-caps label="View All" color="primary" to="/history" size="sm" />
            </div>
            <q-list separator>
              <q-item v-for="ticket in stats.recentTickets" :key="ticket.id" dense>
                <q-item-section avatar>
                  <q-avatar :style="{background: ticket.color + '22'}" size="36px">
                    <q-icon :name="ticket.icon" :style="{color: ticket.color}" size="xs" />
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-caption text-weight-bold text-grey-8">
                    {{ ticket.ticket_number }}
                  </q-item-label>
                  <q-item-label caption>{{ ticket.type_name }} × {{ ticket.quantity }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-weight-bold text-primary">
                    {{ formatCurrency(ticket.total_amount) }}
                  </q-item-label>
                  <q-item-label caption>{{ formatTime(ticket.issued_at) }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item v-if="!stats.recentTickets?.length">
                <q-item-section class="text-center text-grey-4 q-py-md">
                  No tickets issued yet
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from 'src/stores/ticketStore'
import { formatTime } from 'src/utils/util-functions'

const store = useTicketStore()
const { settings } = storeToRefs(store)
const stats = ref({ totalToday: {}, totalAll: {}, byType: [], recentTickets: [] })

const currency = computed(() => settings.value.currency || 'PKR')

const todayDate = computed(() => new Date().toLocaleDateString('en-PK', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
}))

const statCards = computed(() => [
  {
    label: "Today's Revenue",
    value: formatCurrency(stats.value.totalToday?.revenue || 0),
    subtitle: `${stats.value.totalToday?.count || 0} tickets sold`,
    icon: 'payments', color: '#2E7D32', bgColor: 'green-8'
  },
  {
    label: "Today's Tickets",
    value: stats.value.totalToday?.count || 0,
    subtitle: 'issued today',
    icon: 'confirmation_number', color: '#1565C0', bgColor: 'blue-8'
  },
  {
    label: 'Total Revenue',
    value: formatCurrency(stats.value.totalAll?.revenue || 0),
    subtitle: 'all time',
    icon: 'account_balance_wallet', color: '#6A1B9A', bgColor: 'purple-8'
  },
  {
    label: 'Total Tickets',
    value: stats.value.totalAll?.count || 0,
    subtitle: 'all time',
    icon: 'receipt_long', color: '#E65100', bgColor: 'orange-8'
  }
])

function formatCurrency(val) {
  return `${currency.value} ${Number(val || 0).toLocaleString('en-PK', { minimumFractionDigits: 0 })}`
}

function colorName(hex) {
  // Map hex to quasar color name for progress bar
  const map = {
    '#2E7D32': 'green-8', '#1565C0': 'blue-8', '#6A1B9A': 'purple-8',
    '#E65100': 'orange-8', '#AD1457': 'pink-8', '#00695C': 'teal-8'
  }
  return map[hex] || 'primary'
}

async function loadStats() {
  stats.value = await window.electronAPI.getDashboardStats()
}

onMounted(() => {
  store.loadSettings?.()
  loadStats()
})
</script>
