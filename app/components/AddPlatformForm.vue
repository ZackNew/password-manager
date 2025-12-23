<script setup lang="ts">

const emit = defineEmits<{
  add: [platform: Platform];
  cancel: [];
}>();

const name = ref('');
const version = ref('');
const length = ref(16);
const excludeAmbiguous = ref(true);
const error = ref('');

const handleSubmit = () => {
  // Validate
  if (!name.value.trim()) {
    error.value = 'Platform name is required';
    return;
  }

  if (length.value < 12) {
    error.value = 'Password length must be at least 12 characters';
    return;
  }

  if (length.value > 64) {
    error.value = 'Password length must be at most 64 characters';
    return;
  }

  // Create platform object
  const platform: Platform = {
    name: version.value ? `${name.value}-${version.value}` : name.value,
    version: version.value || undefined,
    length: length.value,
    excludeAmbiguous: excludeAmbiguous.value
  };

  emit('add', platform);
  
  // Reset form
  name.value = '';
  version.value = '';
  length.value = 16;
  excludeAmbiguous.value = true;
  error.value = '';
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div>
      <label class="block text-gray-300 text-sm font-medium mb-2">Platform Name</label>
      <input
        v-model="name"
        type="text"
        class="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="e.g., GitHub, Facebook"
      />
    </div>

    <div>
      <label class="block text-gray-300 text-sm font-medium mb-2">
        Version (optional)
      </label>
      <input
        v-model="version"
        type="text"
        class="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="e.g., v1, v2"
      />
      <p class="text-gray-500 text-xs mt-1">Used for password rotation</p>
    </div>

    <div>
      <label class="block text-gray-300 text-sm font-medium mb-2">
        Password Length (12-64)
      </label>
      <input
        v-model.number="length"
        type="number"
        min="12"
        max="64"
        class="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div class="flex items-center">
      <input
        v-model="excludeAmbiguous"
        type="checkbox"
        id="excludeAmbiguous"
        class="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
      />
      <label for="excludeAmbiguous" class="ml-2 text-gray-300 text-sm">
        Exclude ambiguous characters (0/O, 1/l/I)
      </label>
    </div>

    <div v-if="error" class="text-red-400 text-sm">
      {{ error }}
    </div>

    <div class="flex gap-3 pt-2">
      <button
        type="submit"
        class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded transition"
      >
        Add Platform
      </button>
      <button
        type="button"
        @click="emit('cancel')"
        class="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 rounded transition"
      >
        Cancel
      </button>
    </div>
  </form>
</template>