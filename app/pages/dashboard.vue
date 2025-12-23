<script setup lang="ts">
import type { Platform, UpdatePlatformsResponse } from '~/types';

const router = useRouter();

// Get credentials from sessionStorage
const username = ref('');
const masterPassword = ref('');
const encryptedPlatforms = ref('');

// Platform state
const platforms = ref<Platform[]>([]);
const showAddModal = ref(false);
const selectedPlatform = ref<Platform | null>(null);
const generatedPassword = ref('');
const showPassword = ref(false);

// Check authentication and load data
onMounted(() => {
  // Get from sessionStorage
  username.value = sessionStorage.getItem('username') || '';
  masterPassword.value = sessionStorage.getItem('masterPassword') || '';
  encryptedPlatforms.value = sessionStorage.getItem('encryptedPlatforms') || '';

  // Redirect if not authenticated
  if (!username.value || !masterPassword.value) {
    router.push('/');
    return;
  }

  // Decrypt platforms if exist
  if (encryptedPlatforms.value) {
    try {
      platforms.value = decrypt(encryptedPlatforms.value, masterPassword.value);
    } catch (error) {
      console.error('Failed to decrypt platforms:', error);
      platforms.value = [];
    }
  }
});

// Add new platform
const addPlatform = (platform: Platform) => {
  platforms.value.push(platform);
  savePlatforms();
  showAddModal.value = false;
};

// Delete platform
const deletePlatform = (index: number) => {
  if (confirm('Delete this platform?')) {
    platforms.value.splice(index, 1);
    savePlatforms();
  }
};

// Save platforms to server
const savePlatforms = async () => {
  try {
    const encrypted = encrypt(platforms.value, masterPassword.value);
    const masterHash = hashMasterPassword(masterPassword.value);

    await $fetch<UpdatePlatformsResponse>('/api/platforms/update', {
      method: 'POST',
      body: {
        username: username.value,
        masterHash,
        encryptedPlatforms: encrypted
      }
    });

    // Update sessionStorage
    sessionStorage.setItem('encryptedPlatforms', encrypted);
  } catch (error) {
    console.error('Failed to save platforms:', error);
    alert('Failed to save platforms');
  }
};

// Generate password for platform
const handlePlatformClick = (platform: Platform) => {
  selectedPlatform.value = platform;
  generatedPassword.value = generatePassword(masterPassword.value, platform);
  showPassword.value = true;
};

// Copy password to clipboard
const copyPassword = async () => {
  try {
    await navigator.clipboard.writeText(generatedPassword.value);
    alert('Password copied!');
  } catch (error) {
    console.error('Failed to copy:', error);
  }
};

// Close password modal
const closePasswordModal = () => {
  showPassword.value = false;
  selectedPlatform.value = null;
  generatedPassword.value = '';
};

// Logout - clear everything
const logout = () => {
  // Clear sessionStorage
  sessionStorage.removeItem('username');
  sessionStorage.removeItem('masterPassword');
  sessionStorage.removeItem('encryptedPlatforms');
  
  // Clear refs
  username.value = '';
  masterPassword.value = '';
  platforms.value = [];
  
  // Redirect to login
  router.push('/');
};

useHead({
  title: 'Dashboard - Password Manager',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
});
</script>

<template>
  <div class="min-h-screen bg-gray-900 p-4">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-white">Password Manager</h1>
          <p class="text-gray-400 text-sm mt-1">Logged in as: {{ username }}</p>
        </div>
        <button
          @click="logout"
          class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
        >
          Logout
        </button>
      </div>

      <!-- Platform List -->
      <div class="bg-gray-800 rounded-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-white">Your Platforms</h2>
          <button
            @click="showAddModal = true"
            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
          >
            + Add Platform
          </button>
        </div>

        <!-- Empty state -->
        <div v-if="platforms.length === 0" class="text-center py-12">
          <p class="text-gray-400">No platforms yet. Click "Add Platform" to get started.</p>
        </div>

        <!-- Platform cards -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="(platform, index) in platforms"
            :key="index"
            class="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition cursor-pointer group"
            @click="handlePlatformClick(platform)"
          >
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-white font-medium">{{ platform.name }}</h3>
                <p class="text-gray-400 text-sm mt-1">
                  Length: {{ platform.length }} chars
                  <span v-if="platform.excludeAmbiguous"> • No ambiguous</span>
                </p>
              </div>
              <button
                @click.stop="deletePlatform(index)"
                class="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Platform Modal -->
      <div
        v-if="showAddModal"
        class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
        @click.self="showAddModal = false"
      >
        <div class="bg-gray-800 rounded-lg p-6 max-w-md w-full">
          <h3 class="text-xl font-semibold text-white mb-4">Add Platform</h3>
          
          <AddPlatformForm @add="addPlatform" @cancel="showAddModal = false" />
        </div>
      </div>

      <!-- Password Display Modal -->
      <div
        v-if="showPassword"
        class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
        @click.self="closePasswordModal"
      >
        <div class="bg-gray-800 rounded-lg p-6 max-w-md w-full">
          <h3 class="text-xl font-semibold text-white mb-4">
            Password for {{ selectedPlatform?.name }}
          </h3>
          
          <div class="bg-gray-700 p-4 rounded mb-4">
            <code class="text-white text-lg font-mono break-all">{{ generatedPassword }}</code>
          </div>

          <div class="flex gap-3">
            <button
              @click="copyPassword"
              class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition"
            >
              Copy Password
            </button>
            <button
              @click="closePasswordModal"
              class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>