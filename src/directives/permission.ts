/**
 * Global authority directive
 * Used for fine-grained control of component permissions
 * @Example v-auth="RoleEnum.TEST"
 */
import type { App, Directive, DirectiveBinding } from 'vue';
import { watchEffect, type WatchStopHandle } from 'vue';

import { usePermission } from '/@/hooks/web/usePermission';

type AuthEl = HTMLElement & {
  __authStopHandle?: WatchStopHandle;
  __authOriginalDisplay?: string;
};

const authDirective: Directive = {
  mounted(el: AuthEl, binding: DirectiveBinding<any>) {
    const { hasPermission } = usePermission();
    const value = binding.value;

    if (!value) return;

    el.__authOriginalDisplay = el.style.display;

    el.__authStopHandle = watchEffect(() => {
      const hasAuth = hasPermission(value);
      if (!hasAuth) {
        el.style.display = 'none';
      } else {
        el.style.display = el.__authOriginalDisplay || '';
      }
    });
  },

  updated(el: AuthEl, binding: DirectiveBinding<any>) {
    if (binding.value === binding.oldValue) return;

    const { hasPermission } = usePermission();
    const value = binding.value;

    if (!value) {
      el.style.display = el.__authOriginalDisplay || '';
      return;
    }

    const hasAuth = hasPermission(value);
    if (!hasAuth) {
      el.style.display = 'none';
    } else {
      el.style.display = el.__authOriginalDisplay || '';
    }
  },

  unmounted(el: AuthEl) {
    if (el.__authStopHandle) {
      el.__authStopHandle();
      delete el.__authStopHandle;
    }
  },
};

export function setupPermissionDirective(app: App) {
  app.directive('auth', authDirective);
}

export default authDirective;
