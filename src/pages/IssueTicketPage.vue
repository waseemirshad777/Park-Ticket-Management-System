<template>
  <q-page class="q-pa-lg">
    <div class="row items-center q-mb-lg">
      <div class="page-title">
        <q-icon name="confirmation_number" color="primary" class="q-mr-sm" />
        Issue Ticket
      </div>
    </div>

    <div class="row q-gutter-lg">
      <!-- Left: Ticket Form -->
      <div class="col-12 col-md-7">
        <q-card flat bordered style="border-radius: 16px">
          <q-card-section class="q-pb-none">
            <div class="text-subtitle1 text-weight-bold q-mb-md">Select Ticket Type</div>
            <!-- Ticket Type Grid -->
            <div class="row q-gutter-sm q-mb-md">
              <div v-for="type in activeTypes" :key="type.id" class="col-auto">
                <q-card
                  flat
                  bordered
                  clickable
                  :class="['ticket-type-card', selectedType?.id === type.id ? 'selected' : '']"
                  :style="
                    selectedType?.id === type.id
                      ? { borderColor: type.color, background: type.color + '15' }
                      : {}
                  "
                  @click="selectType(type)"
                >
                  <q-card-section class="q-pa-md column items-center">
                    <!-- {{ index + 1 }} -->
                    <q-avatar :style="{ background: type.color }" size="40px" class="q-mb-xs">
                      <q-icon :name="type.icon" color="white" size="sm" />
                    </q-avatar>
                    <div
                      class="text-caption text-weight-bold text-center"
                      style="max-width: 80px; line-height: 1.2"
                    >
                      {{ type.name }}
                    </div>
                    <div
                      class="text-caption text-weight-bold q-mt-xs"
                      :style="{ color: type.color }"
                    >
                      {{ currency }} {{ type.price }}
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section v-if="selectedType">
            <div class="text-subtitle2 text-weight-bold q-mb-md">
              Ticket Details
              <q-chip
                :style="{ background: selectedType.color }"
                text-color="white"
                size="sm"
                class="q-ml-sm"
              >
                <q-icon :name="selectedType.icon" size="xs" class="q-mr-xs" />
                {{ selectedType.name }}
              </q-chip>
            </div>

            <q-form @submit.prevent="issueAndPrint()" class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="form.quantity"
                  type="number"
                  prefix="QTY: "
                  min="1"
                  max="100"
                  outlined
                  dense
                  rounded
                  bg-color="grey-1"
                >
                  <template #append>
                    <div class="row no-wrap items-center q-gutter-xs">
                      <q-btn
                        round
                        flat
                        dense
                        icon="remove"
                        size="xs"
                        @click="form.quantity = Math.max(1, form.quantity - 1)"
                      />
                      <q-btn round flat dense icon="add" size="xs" @click="form.quantity++" />
                    </div>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="form.visitor_name"
                  prefix="Name: "
                  outlined
                  dense
                  rounded
                  bg-color="grey-1"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="form.discount_percent"
                  prefix="Disc(%): "
                  type="number"
                  min="0"
                  max="100"
                  outlined
                  dense
                  rounded
                  bg-color="grey-1"
                >
                </q-input>
              </div>
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.payment_method"
                  :options="paymentMethods"
                  outlined
                  dense
                  rounded
                  bg-color="grey-1"
                >
                  <template #prepend><q-icon name="payments" /></template>
                </q-select>
              </div>
              <div class="col-12">
                <q-input
                  v-model="form.notes"
                  placeholder="Notes (optional)"
                  outlined
                  dense
                  rounded
                  bg-color="grey-1"
                />
              </div>
              <q-btn label="Issue and Print" color="primary" type="submit" class="hidden" />
            </q-form>
          </q-card-section>

          <q-card-section v-else class="text-center q-py-xl text-grey-4">
            <q-icon name="touch_app" size="4rem" />
            <div class="text-subtitle1 q-mt-sm">Select a ticket type above to continue</div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Right: Price Summary + Print -->
      <div class="col-12 col-md-4">
        <q-card flat bordered style="border-radius: 16px; position: sticky; top: 16px">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">
              <q-icon name="receipt" color="primary" class="q-mr-xs" />
              Bill Summary
            </div>

            <div v-if="selectedType">
              <q-list>
                <q-item dense>
                  <q-item-section><q-item-label caption>Ticket Type</q-item-label></q-item-section>
                  <q-item-section side
                    ><strong>{{ selectedType.name }}</strong></q-item-section
                  >
                </q-item>
                <q-item dense>
                  <q-item-section><q-item-label caption>Unit Price</q-item-label></q-item-section>
                  <q-item-section side>{{ currency }} {{ effectiveUnitPrice }}</q-item-section>
                </q-item>
                <q-item dense v-if="selectedType.discount_percent > 0">
                  <q-item-section
                    ><q-item-label caption class="text-green"
                      >Type Discount</q-item-label
                    ></q-item-section
                  >
                  <q-item-section side class="text-green"
                    >-{{ selectedType.discount_percent }}%</q-item-section
                  >
                </q-item>
                <q-item dense>
                  <q-item-section><q-item-label caption>Quantity</q-item-label></q-item-section>
                  <q-item-section side>× {{ form.quantity }}</q-item-section>
                </q-item>
                <q-item dense v-if="form.discount_percent > 0">
                  <q-item-section
                    ><q-item-label caption class="text-orange"
                      >Extra Discount</q-item-label
                    ></q-item-section
                  >
                  <q-item-section side class="text-orange"
                    >-{{ form.discount_percent }}%</q-item-section
                  >
                </q-item>
              </q-list>
              <q-separator class="q-my-sm" />
              <div class="row items-center q-px-sm">
                <div class="text-subtitle2 text-weight-bold">Total</div>
                <q-space />
                <div class="text-h5 text-weight-bold text-primary">
                  {{ currency }} {{ totalAmount }}
                </div>
              </div>
              <div v-if="savedAmount > 0" class="text-center q-mt-xs">
                <q-chip color="green" text-color="white" size="sm" icon="savings">
                  Saved {{ currency }} {{ savedAmount }}
                </q-chip>
              </div>
            </div>
            <div v-else class="text-center text-grey-4 q-py-md">
              <q-icon name="receipt_long" size="2.5rem" />
              <div class="text-caption q-mt-xs">No ticket selected</div>
            </div>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <q-btn
              unelevated
              color="primary"
              icon="print"
              label="Issue & Print Ticket"
              class="full-width"
              size="lg"
              rounded
              no-caps
              :disable="!selectedType"
              :loading="issuing"
              @click="issueAndPrint"
            />
            <q-btn
              flat
              color="grey-6"
              label="Reset"
              class="full-width q-mt-sm"
              size="sm"
              no-caps
              @click="reset"
            />
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from 'stores/ticketStore'
import { onMounted } from 'vue'
import { errorNotify, successNotify } from 'src/utils/util-functions'

const store = useTicketStore()
const { activeTicketTypes, settings } = storeToRefs(store)

onMounted(() => {
  store.loadTicketTypes()
  store.loadSettings?.()
})

const activeTypes = computed(() => activeTicketTypes.value)
const currency = computed(() => settings.value.currency || 'PKR')

const selectedType = ref(null)
const issuing = ref(false)

const form = ref({
  visitor_name: '',
  quantity: 1,
  discount_percent: 0,
  payment_method: 'Cash',
  notes: '',
})

const paymentMethods = ['Cash', 'Card', 'Online Transfer', 'Voucher']

const effectiveUnitPrice = computed(() => {
  if (!selectedType.value) return 0
  const typeDisc = selectedType.value.discount_percent || 0
  const price = selectedType.value.price * (1 - typeDisc / 100)
  return Math.round(price * 100) / 100
})

const totalAmount = computed(() => {
  if (!selectedType.value) return 0
  const base = effectiveUnitPrice.value * form.value.quantity
  const extraDisc = form.value.discount_percent || 0
  const totalDisc = Math.min(extraDisc, 100)
  return Math.round(base * (1 - totalDisc / 100) * 100) / 100
})

const savedAmount = computed(() => {
  if (!selectedType.value) return 0
  const original = selectedType.value.price * form.value.quantity
  return Math.round((original - totalAmount.value) * 100) / 100
})

function selectType(type) {
  selectedType.value = type

  setTimeout(() => {
    document.querySelector('input[type="number"]')?.focus()
  }, 50)
}

function reset() {
  selectedType.value = null
  form.value = {
    visitor_name: '',
    quantity: 1,
    discount_percent: 0,
    payment_method: 'Cash',
    notes: '',
  }
}

async function issueAndPrint() {
  if (!selectedType.value) return
  issuing.value = true
  try {
    const typeDisc = selectedType.value.discount_percent || 0
    const extraDisc = form.value.discount_percent || 0
    const totalDisc = Math.min(typeDisc + extraDisc, 100)
    const original = selectedType.value.price * form.value.quantity
    const discAmount = Math.round((original - totalAmount.value) * 100) / 100

    const ticketData = {
      ticket_type_id: selectedType.value.id,
      visitor_name: form.value.visitor_name || null,
      quantity: form.value.quantity,
      unit_price: selectedType.value.price,
      discount_percent: totalDisc,
      discount_amount: discAmount,
      total_amount: totalAmount.value,
      payment_method: form.value.payment_method,
      notes: form.value.notes || null,
    }

    const cleanSettings = {
      park_name: settings.value.park_name,
      park_address: settings.value.park_address,
      park_phone: settings.value.park_phone,
      currency: settings.value.currency,
      receipt_footer: settings.value.receipt_footer,
    }

    const result = await window.electronAPI.printReceipt({
      ticketData,
      settings: cleanSettings,
    })

    if (result.status === 'cancelled') {
      errorNotify('Print cancelled. Ticket not counted.')
    } else {
      successNotify('Ticket issued & printed successfully!')
    }

    reset()
  } catch (err) {
    errorNotify('Error issuing ticket: ' + err.message)
  } finally {
    issuing.value = false
  }
}
</script>

<style scoped>
.ticket-type-card {
  width: 100px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 12px !important;
  border: 2px solid transparent !important;
}
.ticket-type-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1) !important;
}
.ticket-type-card.selected {
  border-width: 2px !important;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15) !important;
}
</style>
