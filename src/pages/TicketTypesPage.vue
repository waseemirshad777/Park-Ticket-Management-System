<template>
  <q-page class="q-pa-lg">
    <div class="row items-center q-mb-lg">
      <div class="page-title">
        <q-icon name="category" color="primary" class="q-mr-sm" />
        Ticket Types
      </div>
      <q-space />
      <q-btn unelevated color="primary" icon="add" label="Add Ticket Type"
        rounded no-caps @click="openAddDialog" />
    </div>

    <!-- Filter by category -->
    <div class="row q-gutter-sm q-mb-md">
      <q-btn
        v-for="cat in ['all', ...categories]" :key="cat"
        :unelevated="filterCat === cat"
        :flat="filterCat !== cat"
        :color="filterCat === cat ? 'primary' : 'grey-6'"
        :label="cat.charAt(0).toUpperCase() + cat.slice(1)"
        rounded no-caps size="sm"
        @click="filterCat = cat"
      />
    </div>

    <!-- Ticket Type Cards Grid -->
    <div class="row q-col-gutter-md">
      <div
        v-for="type in filteredTypes"
        :key="type.id"
        class="col-12 col-sm-6 col-md-4"
      >
        <q-card flat bordered class="ticket-type-manage-card" :style="`border-top: 4px solid ${type.color}`">
          <q-card-section>
            <div class="row items-start no-wrap">
              <q-avatar :style="{background: type.color}" size="48px" class="q-mr-md">
                <q-icon :name="type.icon" color="white" />
              </q-avatar>
              <div class="col">
                <div class="text-subtitle2 text-weight-bold">{{ type.name }}</div>
                <div class="text-caption text-grey-6 q-mt-xs">{{ type.description || 'No description' }}</div>
                <div class="row items-center q-mt-sm q-gutter-xs">
                  <span class="category-badge" :style="{background: type.color + '22', color: type.color}">
                    {{ type.category }}
                  </span>
                  <q-chip :color="type.is_active ? 'positive' : 'negative'"
                    text-color="white" dense>
                    {{ type.is_active ? 'Active' : 'Inactive' }}
                  </q-chip>
                </div>
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="q-py-sm">
            <div class="row items-center">
              <div>
                <div class="text-h6 text-weight-bold" :style="{color: type.color}">
                  {{ currency }} {{ type.price }}
                </div>
                <div class="text-caption text-grey-5">per ticket</div>
              </div>
              <q-space />
              <div v-if="type.discount_percent > 0" class="text-right">
                <div class="text-caption text-green text-weight-bold">
                  <q-icon name="local_offer" size="xs" /> {{ type.discount_percent }}% off
                </div>
                <div class="text-caption text-grey-5 q-mt-xs" style="text-decoration:line-through">
                  {{ currency }} {{ type.price }}
                </div>
                <div class="text-caption text-green text-weight-bold">
                  {{ currency }} {{ (type.price * (1 - type.discount_percent / 100)).toFixed(0) }}
                </div>
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat dense size="sm" icon="discount" color="orange"
              label="Discount" no-caps @click="openDiscountDialog(type)" />
            <q-btn flat dense size="sm" icon="edit" color="primary"
              label="Edit" no-caps @click="openEditDialog(type)" />
            <q-btn flat dense size="sm" icon="delete" color="negative"
              label="Delete" no-caps @click="confirmDelete(type)" />
          </q-card-actions>
        </q-card>
      </div>

      <!-- Empty State -->
      <div v-if="filteredTypes.length === 0" class="col-12 text-center q-py-xl text-grey-4">
        <q-icon name="category" size="5rem" />
        <div class="text-subtitle1 q-mt-md">No ticket types found</div>
        <q-btn flat color="primary" label="Add one now" no-caps @click="openAddDialog" class="q-mt-sm" />
      </div>
    </div>

    <!-- Add/Edit Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card style="min-width:480px; border-radius:16px">
        <q-form @submit.prevent="saveType">
        <q-card-section class="gradient-header">
          <div class="text-h6 text-white">
            <q-icon :name="isEditing ? 'edit' : 'add_circle'" class="q-mr-sm" />
            {{ isEditing ? 'Edit' : 'Add' }} Ticket Type
          </div>
        </q-card-section>

        <q-card-section class="q-gutter-md q-pt-md">
          <div class="row q-gutter-y-md">
            <div class="col-12 field">
              <div class="label">Ticket Name *</div>
              <q-input v-model="dialogForm.name" placeholder="e.g Train Ticket" outlined dense rounded
                bg-color="grey-1" required />
            </div>
            <div class="col-12 field">
              <div class="label">Price (PKR) *</div>
              <q-input v-model.number="dialogForm.price" placeholder="Price (PKR) *" type="number"
                outlined dense rounded bg-color="grey-1" min="1" step="any" required>
                <template #prepend><q-icon name="payments" /></template>
              </q-input>
            </div>
            <div class="col-12 field">
              <div class="label">Description</div>
              <q-input v-model="dialogForm.description" placeholder="Description" outlined dense rounded
                bg-color="grey-1" />
            </div>
            <div class="col-12 field">
              <div class="label">Category</div>
              <q-select v-model="dialogForm.category" placeholder="Category" :options="categoryOptions"
                outlined dense rounded bg-color="grey-1" emit-value map-options />
            </div>
            <!-- <div class="col-12 col-sm-6">
              <q-input v-model="dialogForm.icon" label="Icon Name" outlined dense rounded
                bg-color="grey-1">
                <template #prepend>
                  <q-icon :name="dialogForm.icon || 'confirmation_number'" />
                </template>
                <template #hint>
                  <a href="https://fonts.google.com/icons" target="_blank" class="text-primary" style="font-size:10px">Browse Material Icons</a>
                </template>
              </q-input>
            </div> -->
            <div class="col-12 col-sm-6">
              <div class="text-caption text-grey-6 q-mb-xs">Color</div>
              <div class="row q-gutter-xs">
                <div
                  v-for="c in colorOptions" :key="c"
                  :style="{background: c, width:'28px', height:'28px', borderRadius:'50%',
                    cursor:'pointer', border: dialogForm.color === c ? '3px solid #333' : '2px solid transparent'}"
                  @click="dialogForm.color = c"
                />
                <q-input v-model="dialogForm.color" dense outlined rounded bg-color="grey-1"
                  style="width:90px" label="Custom" />
              </div>
            </div>
            <div class="col-12 col-sm-6" v-if="isEditing">
              <q-toggle v-model="dialogFormActive" label="Active" color="positive" />
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md q-pt-none">
          <q-btn flat label="Cancel" v-close-popup no-caps />
          <q-btn unelevated type="submit" color="primary" :label="isEditing ? 'Save Changes' : 'Add Type'"
            no-caps rounded :loading="saving" />
        </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Discount Dialog -->
    <q-dialog v-model="showDiscountDialog">
      <q-card style="min-width:360px; border-radius:16px">
        <q-card-section class="gradient-header">
          <div class="text-h6 text-white">
            <q-icon name="local_offer" class="q-mr-sm" />
            Set Discount — {{ discountTarget?.name }}
          </div>
        </q-card-section>
        <q-card-section class="q-pt-md">
          <div class="text-caption text-grey-6 q-mb-sm">
            This discount applies only to this ticket type. Use 0 to remove discount.
          </div>
          <q-input v-model.number="discountValue" label="Discount (%)" type="number"
            min="0" max="100" outlined rounded bg-color="grey-1">
            <template #prepend><q-icon name="percent" /></template>
          </q-input>
          <div v-if="discountTarget && discountValue > 0" class="q-mt-md text-center">
            <q-chip color="green" text-color="white">
              Price after discount: {{ currency }}
              {{ (discountTarget.price * (1 - discountValue / 100)).toFixed(0) }}
            </q-chip>
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md q-pt-none">
          <q-btn flat label="Cancel" v-close-popup no-caps />
          <q-btn unelevated color="orange" label="Apply Discount" no-caps rounded
            @click="applyDiscount" :loading="saving" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from 'stores/ticketStore'
import { successNotify, warningNotify, errorNotify } from 'src/utils/util-functions'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const store = useTicketStore()
const { ticketTypes, settings } = storeToRefs(store)

const currency = computed(() => settings.value.currency || 'PKR')
onMounted(async () => {
  await store.loadTicketTypes()
  await store.loadSettings?.()
})

const filterCat = ref('all')
const categories = ['entry', 'ride', 'attraction', 'general', 'food', 'other']
const categoryOptions = categories.map(c => ({ label: c.charAt(0).toUpperCase() + c.slice(1), value: c }))
const colorOptions = ['#2E7D32', '#1565C0', '#6A1B9A', '#E65100', '#AD1457', '#00695C', '#1976D2', '#F57F17', '#BF360C', '#37474F']

const filteredTypes = computed(() =>
  filterCat.value === 'all'
    ? ticketTypes.value
    : ticketTypes.value.filter(t => t.category === filterCat.value)
)

// Add/Edit
const showDialog = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const dialogFormActive = ref(true)
const dialogForm = ref({
  name: '', description: '', price: 0, category: 'ride', color: '#1565C0', icon: 'confirmation_number'
})

function openAddDialog() {
  isEditing.value = false
  dialogForm.value = { name: '', description: '', price: 0, category: 'ride', color: '#1565C0', icon: 'confirmation_number' }
  dialogFormActive.value = true
  showDialog.value = true
}

function openEditDialog(type) {
  isEditing.value = true
  dialogForm.value = { ...type }
  dialogFormActive.value = type.is_active === 1
  showDialog.value = true
}

async function saveType() {
  if (!dialogForm.value.name || !dialogForm.value.price) {
    warningNotify('Please fill all required fields')
    return
  }
  saving.value = true
  try {
    const data = { ...dialogForm.value, is_active: dialogFormActive.value ? 1 : 0 }
    if (isEditing.value) {
      await store.updateTicketType(data)
      successNotify('Ticket type updated!')
    } else {
      await store.addTicketType(data)
      successNotify('Ticket type added!')
    }
    showDialog.value = false
  } catch (err) {
    errorNotify(err.message)
  } finally {
    saving.value = false
  }
}

function confirmDelete(type) {
  $q.dialog({
    title: 'Delete Ticket Type',
    message: `Are you sure you want to delete "${type.name}"? This cannot be undone.`,
    cancel: true,
    color: 'negative',
    ok: { label: 'Delete', color: 'negative', unelevated: true }
  }).onOk(async () => {
    try {
      await store.deleteTicketType(type.id)
      successNotify('Ticket type deleted!')
    } catch (err) {
      errorNotify(err.message)
    }
  })
}

// Discount
const showDiscountDialog = ref(false)
const discountTarget = ref(null)
const discountValue = ref(0)

function openDiscountDialog(type) {
  discountTarget.value = type
  discountValue.value = type.discount_percent || 0
  showDiscountDialog.value = true
}

async function applyDiscount() {
  saving.value = true
  try {
    await store.updateTicketType({ ...discountTarget.value, discount_percent: discountValue.value })
    successNotify('Discount applied!')
    showDiscountDialog.value = false
  } catch (err) {
    errorNotify(err.message)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.ticket-type-manage-card {
  border-radius: 14px !important;
  height: 100%;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.ticket-type-manage-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1) !important;
}
.field {
  display: flex;
  align-items: center;
  .label {
    margin-right: 12px;
    min-width: 90px;
  }
  .q-input, .q-select {
    flex: 1;
  }
}
</style>
