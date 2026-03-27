import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/identity-sdk/vitest.config.ts',
  'apps/skyrent-web/vitest.config.ts',
]);
