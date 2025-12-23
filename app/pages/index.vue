<script setup lang="ts">
import type { LoginResponse, InitResponse } from '~/types';

const username = ref('');
const masterPassword = ref('');
const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  if (!username.value || !masterPassword.value) {
    error.value = 'Please enter username and master password';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const masterHash = hashMasterPassword(masterPassword.value);
    
    const response = await $fetch<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: {
        username: username.value,
        masterHash
      }
    });

    if (response.success) {
      // Store in sessionStorage (cleared when tab closes)
      sessionStorage.setItem('username', username.value);
      sessionStorage.setItem('masterPassword', masterPassword.value);
      sessionStorage.setItem('encryptedPlatforms', response.user.encryptedPlatforms || '');
      
      // Navigate without query params
      navigateTo('/dashboard');
    }
  } catch (err: any) {
    error.value = err.data?.message || 'Login failed';
  } finally {
    loading.value = false;
  }
};

const handleInit = async () => {
  if (!username.value || !masterPassword.value) {
    error.value = 'Please enter username and master password';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const masterHash = hashMasterPassword(masterPassword.value);
    
    const response = await $fetch<InitResponse>('/api/auth/init', {
      method: 'POST',
      body: {
        username: username.value,
        masterHash
      }
    });

    if (response.success) {
      // Store in sessionStorage
      sessionStorage.setItem('username', username.value);
      sessionStorage.setItem('masterPassword', masterPassword.value);
      sessionStorage.setItem('encryptedPlatforms', '');
      
      // Navigate without query params
      navigateTo('/dashboard');
    }
  } catch (err: any) {
    error.value = err.data?.message || 'Initialization failed';
  } finally {
    loading.value = false;
  }
};

useHead({
  title: 'Password Manager',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
});
</script>

<template>
  <div class="min-h-screen bg-gray-900 flex items-center justify-center p-4">
    <div class="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
      <h1 class="text-3xl font-bold text-white mb-6 text-center">Password Manager</h1>
      
      <div class="space-y-4">
        <div>
          <label class="block text-gray-300 text-sm font-medium mb-2">Username</label>
          <input
            v-model="username"
            type="text"
            class="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter username"
            @keyup.enter="handleLogin"
          />
        </div>

        <div>
          <label class="block text-gray-300 text-sm font-medium mb-2">Master Password</label>
          <input
            v-model="masterPassword"
            type="password"
            class="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter master password"
            @keyup.enter="handleLogin"
          />
        </div>

        <div v-if="error" class="text-red-400 text-sm">
          {{ error }}
        </div>

        <div class="flex gap-3">
          <button
            @click="handleLogin"
            :disabled="loading"
            class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-medium py-2 px-4 rounded transition"
          >
            {{ loading ? 'Loading...' : 'Login' }}
          </button>

          <button
            @click="handleInit"
            :disabled="loading"
            class="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-medium py-2 px-4 rounded transition"
          >
            {{ loading ? 'Loading...' : 'Initialize' }}
          </button>
        </div>

        <p class="text-gray-400 text-xs text-center mt-4">
          First time? Click <strong>Initialize</strong><br/>
          Already have account? Click <strong>Login</strong>
        </p>
      </div>
    </div>
  </div>
</template>