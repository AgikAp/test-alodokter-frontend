<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { apiClient } from '../services/api'

const router = useRouter()
const doctors = ref<any[]>([])
const selectedDoctor = ref('')
const appointmentDate = ref('')
const startTime = ref('')
const endTime = ref('')
const error = ref('')
const isLoading = ref(false)
const isDoctorLoading = ref(false)

const loadDoctors = async () => {
  isDoctorLoading.value = true
  error.value = ''

  try {
    const response = await apiClient.getDoctors()
    
    if (!response.success) {
      error.value = response.error || 'Failed to load doctors'
      return
    }

    doctors.value = (response.data as any) || []
  } catch (err: any) {
    error.value = err.message || 'An error occurred'
  } finally {
    isDoctorLoading.value = false
  }
}

const validateForm = (): boolean => {
  error.value = ''

  if (!selectedDoctor.value) {
    error.value = 'Please select a doctor'
    return false
  }

  if (!appointmentDate.value) {
    error.value = 'Please select a date'
    return false
  }

  if (!startTime.value) {
    error.value = 'Please select a start time'
    return false
  }

  if (!endTime.value) {
    error.value = 'Please select an end time'
    return false
  }

  const start = new Date(`2024-01-01 ${startTime.value}`)
  const end = new Date(`2024-01-01 ${endTime.value}`)

  if (end <= start) {
    error.value = 'End time must be after start time'
    return false
  }

  return true
}

const handleCreateAppointment = async () => {
  if (!validateForm()) {
    return
  }

  isLoading.value = true

  try {
    const response = await apiClient.createAppointment({
      doctor_id: selectedDoctor.value,
      date: appointmentDate.value,
      start_time: startTime.value,
      end_time: endTime.value
    })
    
    if (!response.success) {
      error.value = response.error || 'Failed to create appointment'
      return
    }

    router.push('/appointments')
  } catch (err: any) {
    error.value = err.message || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}

const handleCancel = () => {
  router.push('/appointments')
}

const getMinDate = (): string => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
}

onMounted(() => {
  loadDoctors()
})
</script>

<template>
  <div class="create-appointment-container">
    <div class="header">
      <div class="header-content">
        <h1>Create Appointment</h1>
      </div>
    </div>

    <div class="content">
      <div class="form-card">
        <form @submit.prevent="handleCreateAppointment">
          <div class="form-group">
            <label for="doctor">Select Doctor</label>
            <select
              id="doctor"
              v-model="selectedDoctor"
              :disabled="isDoctorLoading"
              required
            >
              <option value="">-- Choose a doctor --</option>
              <option
                v-for="doctor in doctors"
                :key="doctor._id"
                :value="doctor._id"
              >
                {{ doctor.name }}
              </option>
            </select>
            <small v-if="isDoctorLoading">Loading doctors...</small>
          </div>

          <div class="form-group">
            <label for="date">Appointment Date</label>
            <input
              id="date"
              v-model="appointmentDate"
              type="date"
              :min="getMinDate()"
              required
            />
            <small>Select a date from tomorrow onwards</small>
          </div>

          <div class="time-row">
            <div class="form-group">
              <label for="start-time">Start Time</label>
              <input
                id="start-time"
                v-model="startTime"
                type="time"
                required
              />
            </div>

            <div class="form-group">
              <label for="end-time">End Time</label>
              <input
                id="end-time"
                v-model="endTime"
                type="time"
                required
              />
            </div>
          </div>

          <div v-if="error" class="error-message">
            {{ error }}
          </div>

          <div class="form-actions">
            <button
              type="button"
              @click="handleCancel"
              class="btn-secondary"
              :disabled="isLoading"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn-primary"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Creating...' : 'Create Appointment' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.create-appointment-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

h1 {
  margin: 0;
  font-size: 28px;
}

.content {
  max-width: 600px;
  margin: 30px auto;
  padding: 0 20px;
}

.form-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.form-group {
  margin-bottom: 25px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 600;
  font-size: 14px;
}

input[type="date"],
input[type="time"],
select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.3s;
}

input[type="date"]:focus,
input[type="time"]:focus,
select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

input[type="date"]:disabled,
input[type="time"]:disabled,
select:disabled {
  background-color: #f5f5f5;
  color: #999;
}

small {
  display: block;
  margin-top: 5px;
  color: #666;
  font-size: 12px;
}

.time-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.error-message {
  color: #721c24;
  background-color: #f8d7da;
  padding: 12px;
  border-radius: 5px;
  margin-bottom: 20px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-primary {
  background-color: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #764ba2;
}

.btn-secondary {
  background-color: #e9ecef;
  color: #333;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #dee2e6;
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .time-row {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }
}
</style>
