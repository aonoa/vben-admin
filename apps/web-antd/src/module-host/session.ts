import { ref } from 'vue';

export const moduleEpoch = ref(0);

export function invalidateModules() {
  moduleEpoch.value++;
}
