<template>
  <q-page class="q-pa-lg">
    <div class="row items-center q-mb-lg">
      <div class="page-title">
        <q-icon name="history" color="primary" class="q-mr-sm" />
        Ticket History
      </div>
    </div>

    <!-- Filters -->
    <q-card flat bordered class="q-mb-lg" style="border-radius:12px">
      <q-card-section>
        <div class="row q-gutter-md items-end">
          <div class="col-12 col-sm-4">
            <q-input v-model="filters.search" placeholder="Search ticket # or name"
              outlined dense rounded bg-color="grey-1" clearable @update:model-value="loadTickets">
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-4">
            <q-input v-model="filters.date" label="Filter by Date" type="date"
              outlined dense rounded bg-color="grey-1" clearable @update:model-value="loadTickets">
              <template #prepend><q-icon name="event" /></template>
            </q-input>
          </div>
          <div class="col-auto">
            <q-btn flat color="grey-6" icon="refresh" label="Refresh" no-caps @click="loadTickets" />
          </div>
          <div class="col-auto">
            <q-btn flat color="grey-6" icon="clear" label="Clear" no-caps @click="clearFilters" />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Summary bar -->
    <div v-if="tickets.length" class="row q-gutter-md q-mb-md">
      <q-chip color="primary" text-color="white" icon="receipt">
        {{ tickets.length }} tickets
      </q-chip>
      <q-chip color="positive" text-color="white" icon="payments">
        Total: {{ currency }} {{ totalRevenue.toLocaleString() }}
      </q-chip>
    </div>

    <!-- Table -->
    <q-card flat bordered style="border-radius:12px">
      <q-table
        :rows="tickets"
        :columns="columns"
        row-key="id"
        flat
        :loading="loading"
        :rows-per-page-options="[20, 50, 100]"
        rows-per-page-label="Per page"
        no-data-label="No tickets found"
      >
        <template #body-cell-type_name="props">
          <q-td :props="props">
            <div class="row items-center no-wrap q-gutter-xs">
              <q-avatar :style="{background: props.row.color}" size="24px">
                <q-icon :name="props.row.icon" color="white" size="xs" />
              </q-avatar>
              <span class="text-caption text-weight-medium">{{ props.value }}</span>
            </div>
          </q-td>
        </template>

        <template #body-cell-total_amount="props">
          <q-td :props="props">
            <span class="text-weight-bold text-primary">{{ currency }} {{ props.value }}</span>
            <div v-if="props.row.discount_amount > 0" class="text-caption text-green">
              saved {{ currency }} {{ props.row.discount_amount }}
            </div>
          </q-td>
        </template>
        <template #body-cell-status="props">
          <q-td :props="props" class="text-capitalize">
            <StatusBadges :status="props.value"/>
          </q-td>
        </template>

        <template #body-cell-issued_at="props">
          <q-td :props="props">
            <div class="text-caption">{{ formatDate(props.value) }}</div>
            <div class="text-caption text-grey-5">{{ formatTime(props.value) }}</div>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn flat round dense size="sm" icon="print" color="primary"
              @click="viewAndPrint(props.row)" />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Reprint Dialog -->
    <q-dialog v-model="showReprint">
      <q-card style="min-width:320px; border-radius:16px">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-subtitle1 text-weight-bold">Reprint Receipt</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section>
          <div id="receipt-content" class="receipt-print" v-if="selectedTicket">
            <div class="text-center q-mb-sm">
              <div style="font-size:14px; font-weight:bold;">{{ settings.park_name }}</div>
              <div style="font-size:10px;">{{ settings.park_address }}</div>
              <div style="font-size:10px;">Tel: {{ settings.park_phone }}</div>
              <div style="border-top:1px dashed #333; margin: 6px 0;"></div>
              <div style="font-size:10px;">ADMISSION TICKET (REPRINT)</div>
              <div style="border-bottom:1px dashed #333; margin: 6px 0;"></div>
            </div>
            <div class="row" style="font-size:10px; margin-bottom:3px">
              <span>Ticket #</span>
              <span style="margin-left:auto; font-weight:bold;">{{ selectedTicket.ticket_number }}</span>
            </div>
            <div class="row" style="font-size:10px; margin-bottom:3px" v-if="selectedTicket.visitor_name">
              <span>Name</span>
              <span style="margin-left:auto;">{{ selectedTicket.visitor_name }}</span>
            </div>
            <div class="row" style="font-size:10px; margin-bottom:3px">
              <span>Type</span>
              <span style="margin-left:auto;">{{ selectedTicket.type_name }}</span>
            </div>
            <div class="row" style="font-size:10px; margin-bottom:3px">
              <span>Qty × Unit</span>
              <span style="margin-left:auto;">{{ selectedTicket.quantity }} × {{ currency }} {{ selectedTicket.unit_price }}</span>
            </div>
            <div class="row" style="font-size:10px; margin-bottom:3px" v-if="selectedTicket.discount_amount > 0">
              <span>Discount</span>
              <span style="margin-left:auto; color:green;">-{{ currency }} {{ selectedTicket.discount_amount }}</span>
            </div>
            <div style="border-top:1px dashed #333; margin: 6px 0;"></div>
            <div class="row" style="font-size:13px; font-weight:bold; margin-bottom:3px">
              <span>TOTAL</span>
              <span style="margin-left:auto;">{{ currency }} {{ selectedTicket.total_amount }}</span>
            </div>
            <div style="border-bottom:1px dashed #333; margin: 6px 0;"></div>
            <div style="font-size:9px;">Date: {{ formatDate(selectedTicket.issued_at) }} {{ formatTime(selectedTicket.issued_at) }}</div>
            <div style="font-size:9px;">Payment: {{ selectedTicket.payment_method }}</div>
            <div style="border-top:1px dashed #333; margin: 8px 0;"></div>
            <div style="text-align:center; font-size:9px; font-style:italic;">{{ settings.receipt_footer }}</div>
          </div>
        </q-card-section>
        <q-card-actions>
          <q-btn unelevated color="primary" icon="print" label="Print" class="full-width" no-caps rounded @click="() => window.print()" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from 'stores/ticketStore'
import StatusBadges from 'src/components/StatusBadges.vue'
import { formatTime, formatDate } from 'src/utils/util-functions'

onMounted( () => {
  loadTickets()
  store.loadSettings?.()
})

const store = useTicketStore()
const { settings } = storeToRefs(store)
const currency = computed(() => settings.value.currency || 'PKR')

const tickets = ref([])
const loading = ref(false)
const showReprint = ref(false)
const selectedTicket = ref(null)

const filters = ref({ search: '', date: '' })

const totalRevenue = computed(() => tickets.value.reduce((sum, t) => sum + t.total_amount, 0))

const columns = [
  { name: 'ticket_number', label: 'Ticket #', field: 'ticket_number', align: 'left', sortable: true },
  { name: 'type_name', label: 'Type', field: 'type_name', align: 'left', sortable: true },
  { name: 'visitor_name', label: 'Visitor', field: 'visitor_name', align: 'left', format: v => v || '—' },
  { name: 'quantity', label: 'Qty', field: 'quantity', align: 'center', sortable: true },
  { name: 'total_amount', label: 'Amount', field: 'total_amount', align: 'right', sortable: true },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'issued_at', label: 'Issued', field: 'issued_at', align: 'center', sortable: true },
  { name: 'actions', label: '', field: 'actions', align: 'center' }
]

async function loadTickets() {
  loading.value = true
  try {
    tickets.value = await window.electronAPI.getTickets({
      search: filters.value.search,
      date: filters.value.date
    })
  } finally {
    loading.value = false
  }
}

function clearFilters() {
  filters.value = { search: '', date: '' }
  loadTickets()
}

function viewAndPrint(ticket) {
  selectedTicket.value = ticket
  showReprint.value = true
}

</script>
