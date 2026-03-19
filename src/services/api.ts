const API_BASE_URL = 'http://localhost:3000';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface Appointment {
  _id: string;
  patient_id: string;
  doctor_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  _id: string;
  name: string;
  email: string;
  specialization?: string;
  phone?: string;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
}

export interface User {
  id: string;
  email: string;
  role: string;
  password?: string;
}

class ApiClient {
  private baseUrl = API_BASE_URL;
  private token: string | null = localStorage.getItem('auth_token');

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request<T = any>(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const options: RequestInit = {
        method,
        headers: this.getHeaders(),
      };

      if (data) {
        options.body = JSON.stringify(data);
      }

      const response = await fetch(url, options);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.errors || result.message || 'API Error');
      }

      return {
        success: true,
        data: result.data || result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'An error occurred',
      };
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{ token: string; user: User }>('POST', '/login', { email, password });
  }

  async registerPatient(data: { name: string; email: string; password: string; password_confirmation: string }) {
    return this.request<{ token: string; user: User; patient: { id: string } }>('POST', '/register/patient', data);
  }

  // Appointments endpoints
  async getAppointments(filters?: any) {
    const query = filters ? '?' + new URLSearchParams(filters).toString() : '';
    return this.request<Appointment[]>('GET', `/appointments${query}`);
  }

  async getAppointmentById(id: string) {
    return this.request<Appointment>('GET', `/appointments/${id}`);
  }

  async createAppointment(data: { doctor_id: string; date: string; start_time: string; end_time: string }) {
    return this.request<Appointment>('POST', '/appointments', data);
  }

  async updateAppointment(id: string, data: Partial<Appointment>) {
    return this.request<Appointment>('PATCH', `/appointments/${id}`, data);
  }

  async cancelAppointment(id: string) {
    return this.request<Appointment>('DELETE', `/appointments/${id}`);
  }

  // Doctors endpoints
  async getDoctors() {
    return this.request<Doctor[]>('GET', '/doctor');
  }

  async getDoctorById(id: string) {
    return this.request<Doctor>('GET', `/doctor/${id}`);
  }

  async getDoctorSchedule(doctorId: string, date: string) {
    return this.request('GET', `/doctor/${doctorId}/schedule?date=${date}`);
  }

  // Patients endpoints
  async getPatients() {
    return this.request<Patient[]>('GET', '/patients');
  }

  async getPatientById(id: string) {
    return this.request<Patient>('GET', `/patients/${id}`);
  }

  async createPatient(data: Partial<Patient>) {
    return this.request<Patient>('POST', '/patients', data);
  }

  // Medical History endpoints
  async getMedicalHistory(patientId: string) {
    return this.request('GET', `/patients/${patientId}/medical-history`);
  }
}

export const apiClient = new ApiClient();
