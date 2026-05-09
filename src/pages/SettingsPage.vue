<template>
  <q-page class="q-pa-lg">
    <div class="row items-center q-mb-lg">
      <div class="page-title">
        <q-icon name="settings" color="primary" class="q-mr-sm" />
        Settings
      </div>
    </div>

    <div class="row q-gutter-lg">
      <!-- Park Info -->
      <div class="col-12 col-md-6">
        <q-card flat bordered style="border-radius:16px">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">
              <q-icon name="park" color="green" class="q-mr-xs" />
              Park Information
            </div>
            <div class="q-gutter-md">
              <q-input v-model="form.park_name" label="Park Name *" outlined rounded dense bg-color="grey-1">
                <template #prepend><q-icon name="store" /></template>
              </q-input>
              <q-input v-model="form.park_address" label="Address" outlined rounded dense bg-color="grey-1">
                <template #prepend><q-icon name="location_on" /></template>
              </q-input>
              <q-input v-model="form.park_phone" label="Phone Number" outlined rounded dense bg-color="grey-1">
                <template #prepend><q-icon name="phone" /></template>
              </q-input>
              <q-input v-model="form.receipt_footer" label="Receipt Footer Message" outlined rounded dense
                bg-color="grey-1" type="textarea" rows="2">
                <template #prepend><q-icon name="message" /></template>
              </q-input>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Pricing & Discount -->
      <div class="col-12 col-md-5">
        <q-card flat bordered style="border-radius:16px" class="q-mb-md">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">
              <q-icon name="payments" color="primary" class="q-mr-xs" />
              Pricing & Currency
            </div>
            <div class="q-gutter-md">
              <q-select v-model="form.currency" label="Currency" outlined rounded dense bg-color="grey-1"
                :options="currencyOptions" emit-value map-options>
                <template #prepend><q-icon name="attach_money" /></template>
              </q-select>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Save Button -->
    <div class="row q-mt-lg">
      <q-btn unelevated color="primary" icon="save" label="Save Settings"
        rounded no-caps size="lg" @click="saveSettings" :loading="saving" class="q-px-xl" />
    </div>

    <!-- Receipt Preview -->
    <!-- <div class="row q-mt-lg">
      <div class="col-12 col-md-4">
        <q-card flat bordered style="border-radius:16px">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">
              <q-icon name="preview" color="secondary" class="q-mr-xs" />
              Receipt Preview
            </div>
            <div class="receipt-print">
              <div class="text-center q-mb-sm">
                <div style="font-size:14px; font-weight:bold;">{{ form.park_name }}</div>
                <div style="font-size:10px;">{{ form.park_address }}</div>
                <div style="font-size:10px;">Tel: {{ form.park_phone }}</div>
                <div style="border-top:1px dashed #333; margin: 6px 0;"></div>
                <div style="font-size:10px;">ADMISSION TICKET</div>
                <div style="border-bottom:1px dashed #333; margin: 6px 0;"></div>
              </div>
              <div style="font-size:10px;" class="q-mb-xs">Ticket #: TKT-20250418-1234</div>
              <div style="font-size:10px;" class="q-mb-xs">Type: Park Entry</div>
              <div style="font-size:10px;" class="q-mb-xs">Qty: 2 × {{ form.currency }} 50</div>
              <div style="border-top:1px dashed #333; margin: 6px 0;"></div>
              <div style="font-size:13px; font-weight:bold;" class="q-mb-xs">TOTAL: {{ form.currency }} 100</div>
              <div style="border-bottom:1px dashed #333; margin: 6px 0;"></div>
              <div style="font-size:9px; text-align:center; font-style:italic;">{{ form.receipt_footer }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div> -->
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from 'stores/ticketStore'
import { errorNotify, successNotify } from 'src/utils/util-functions'

const store = useTicketStore()
const { settings } = storeToRefs(store)
const saving = ref(false)

const form = ref({ ...settings.value })

const currencyOptions = [
  { label: 'PKR – Pakistani Rupee', value: 'PKR' },
  { label: 'USD – US Dollar', value: 'USD' },
  { label: 'AED – UAE Dirham', value: 'AED' },
  { label: 'SAR – Saudi Riyal', value: 'SAR' },
]

async function saveSettings() {
  saving.value = true
  try {
    // Spread to plain object so Vue reactive proxy doesn't cross IPC
    const plainSettings = {
      park_name:       String(form.value.park_name || ''),
      park_address:    String(form.value.park_address || ''),
      park_phone:      String(form.value.park_phone || ''),
      receipt_footer:  String(form.value.receipt_footer || ''),
      currency:        String(form.value.currency || 'PKR'),
    }
    await store.saveSettings(plainSettings)
    successNotify('Settings saved successfully!')
  } catch (err) {
    errorNotify('Error saving settings: ' + (err.message || err))
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  form.value = { ...settings.value }
})
</script>
