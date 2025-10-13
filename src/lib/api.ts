import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ServiceRequest, User } from './types';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-092f7182`;

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Helper to make authenticated requests
async function fetchWithAuth<T>(
  endpoint: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<ApiResponse<T>> {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken || publicAnonKey}`,
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error (${endpoint}):`, data);
      return { error: data.error || 'Request failed' };
    }

    return { data };
  } catch (error) {
    console.error(`Network error (${endpoint}):`, error);
    return { error: 'Network error. Please check your connection.' };
  }
}

// Auth API
export async function signUp(
  email: string,
  password: string,
  name: string,
  role: string,
  department?: string,
  phone?: string
): Promise<ApiResponse<{ user: User }>> {
  return fetchWithAuth('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name, role, department, phone }),
  });
}

// Service Requests API
export async function getServices(accessToken: string): Promise<ApiResponse<{ services: ServiceRequest[] }>> {
  return fetchWithAuth('/services', {}, accessToken);
}

export async function createService(
  serviceData: Omit<ServiceRequest, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'createdByName' | 'status'>,
  accessToken: string
): Promise<ApiResponse<{ service: ServiceRequest }>> {
  return fetchWithAuth('/services', {
    method: 'POST',
    body: JSON.stringify(serviceData),
  }, accessToken);
}

export async function updateService(
  id: string,
  updates: Partial<ServiceRequest>,
  accessToken: string
): Promise<ApiResponse<{ service: ServiceRequest }>> {
  return fetchWithAuth(`/services/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  }, accessToken);
}

export async function deleteService(
  id: string,
  accessToken: string
): Promise<ApiResponse<{ success: boolean }>> {
  return fetchWithAuth(`/services/${id}`, {
    method: 'DELETE',
  }, accessToken);
}

// Users API
export async function getUsers(accessToken: string): Promise<ApiResponse<{ users: User[] }>> {
  return fetchWithAuth('/users', {}, accessToken);
}

export async function updateProfile(
  updates: Partial<User>,
  accessToken: string
): Promise<ApiResponse<{ user: User }>> {
  return fetchWithAuth('/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  }, accessToken);
}
