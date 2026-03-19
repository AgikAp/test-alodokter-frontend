<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { apiClient } from '../services/api'
import { authStore } from '../stores/auth'

const router = useRouter()
const appointments = ref<any[]>([])
const isLoading = ref(false)
const error = ref('')

const loadAppointments = async () => {
  isLoading.value = true
  error.value = ''

  try {
    const response = await apiClient.getAppointments()
    
    if (!response.success) {
      error.value = response.error || 'Failed to load appointments'
      return
    }

    appointments.value = (response.data as any) || []
  } catch (err: any) {
    error.value = err.message || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}

const handleCreateAppointment = () => {
  router.push('/appointments/create')
}

const handleLogout = () => {
  authStore.clearAuth()
  router.push('/login')
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatTime = (time: string) => {
  return time.substring(0, 5)
}

onMounted(() => {
  loadAppointments()
})
</script>

<template>
  <div class="appointments-container">
    <div class="header">
      <div class="header-content">
        <h1>My Appointments</h1>
        <div class="header-actions">
          <button @click="handleCreateAppointment" class="btn-primary">
            + New Appointment
          </button>
          <button @click="handleLogout" class="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </div>

    <div class="content">
      <div v-if="error" class="error-message">
        {{ error }}
        <button @click="loadAppointments" class="btn-retry">Retry</button>
      </div>

      <div v-if="isLoading" class="loading">
        <p>Loading appointments...</p>
      </div>

      <div v-else-if="appointments.length === 0" class="empty-state">
        <p>You don't have any appointments yet</p>
        <button @click="handleCreateAppointment" class="btn-primary">
          Create your first appointment
        </button>
      </div>

      <div v-else class="appointments-list">
        <div v-for="appointment in appointments" :key="appointment._id" class="appointment-card">
          <div class="card-header">
            <h3>{{ appointment.doctor.name }}</h3>
            <span class="status">Scheduled</span>
          </div>
          
          <div class="card-details">
            <div class="detail-row">
              <span class="label">Date:</span>
              <span class="value">{{ formatDate(appointment.date) }}</span>
            </div>
            
            <div class="detail-row">
              <span class="label">Time:</span>
              <span class="value">
                {{ formatTime(appointment.start_time) }} - {{ formatTime(appointment.end_time) }}
              </span>
            </div>
            
            <div class="detail-row">
              <span class="label">Doctor ID:</span>
              <span class="value">{{ appointment.doctor._id }}</span>
            </div>
          </div>
          
          <div class="card-footer">
            <small>Created: {{ new Date(appointment.created_at).toLocaleDateString() }}</small>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.appointments-container {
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
  display: flex;
  justify-content: space-between;
  align-items: center;
}

h1 {
  margin: 0;
  font-size: 28px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.content {
  max-width: 1200px;
  margin: 30px auto;
  padding: 0 20px;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 15px;
  border-radius: 5px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-retry {
  background-color: #721c24;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
}

.btn-retry:hover {
  background-color: #5a151b;
}

.loading {
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
}

.empty-state p {
  color: #666;
  margin-bottom: 20px;
  font-size: 16px;
}

.appointments-list {
  display: grid;
  gap: 20px;
}

.appointment-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.appointment-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-header {
  background-color: #f8f9fa;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e9ecef;
}

.card-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.status {
  background-color: #28a745;
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.card-details {
  padding: 20px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.label {
  font-weight: 600;
  color: #666;
}

.value {
  color: #333;
}

.card-footer {
  padding: 12px 20px;
  background-color: #f8f9fa;
  border-top: 1px solid #e9ecef;
  text-align: right;
  color: #999;
}

.btn-primary {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-primary:hover {
  background-color: #218838;
}

.btn-logout {
  background-color: #dc3545;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-logout:hover {
  background-color: #c82333;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 15px;
  }

  .header-actions {
    width: 100%;
    flex-direction: column;
  }

  .btn-primary,
  .btn-logout {
    width: 100%;
  }
}
</style>
