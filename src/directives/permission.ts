/**
 * Global authority directive
 * Used for fine-grained control of component permissions
 * @Example v-auth="RoleEnum.TEST"
 */
import type { App, Directive, DirectiveBinding } from 'vue';
import { watchEffect, type WatchStopHandle } from 'vue';

import { usePermission } from '/@/hooks/web/usePermission';

interface AuthEl extends HTMLElement {
  __authStopHandle?: WatchStopHandle;
  __authParentNode?: ParentNode | null;
  __authNextSibling?: ChildNode | null;
  __authDetached?: boolean;
}

const authDirective: Directive = {
  mounted(el: AuthEl, binding: DirectiveBinding<any>) {
    const { hasPermission } = usePermission();
    const value = binding.value;

    if (!value) return;

    el.__authStopHandle = watchEffect(() => {
      const hasAuth = hasPermission(value);
      if (!hasAuth) {
        if (el.parentNode && !el.__authDetached) {
          el.__authParentNode = el.parentNode;
          el.__authNextSibling = el.nextSibling;
          el.__authParentNode.removeChild(el);
          el.__authDetached = true;
        }
      } else {
        if (el.__authDetached && el.__authParentNode) {
          el.__authParentNode.insertBefore(el, el.__authNextSibling || null);
          el.__authDetached = false;
        }
      }
    });
  },

  updated(el: AuthEl, binding: DirectiveBinding<any>) {
    if (binding.value === binding.oldValue) return;

    const { hasPermission } = usePermission();
    const value = binding.value;

    if (!value) {
      if (el.__authDetached && el.__authParentNode) {
        el.__authParentNode.insertBefore(el, el.__authNextSibling || null);
        el.__authDetached = false;
      }
      return;
    }

    const hasAuth = hasPermission(value);
    if (!hasAuth) {
      if (el.parentNode && !el.__authDetached) {
        el.__authParentNode = el.parentNode;
        el.__authNextSibling = el.nextSibling;
        el.__authParentNode.removeChild(el);
        el.__authDetached = true;
      }
    } else {
      if (el.__authDetached && el.__authParentNode) {
        el.__authParentNode.insertBefore(el, el.__authNextSibling || null);
        el.__authDetached = false;
      }
    }
  },

  unmounted(el: AuthEl) {
    if (el.__authStopHandle) {
      el.__authStopHandle();
      delete el.__authStopHandle;
    }
    delete el.__authParentNode;
    delete el.__authNextSibling;
    delete el.__authDetached;
  },
};

export function setupPermissionDirective(app: App) {
  app.directive('auth', authDirective);
}

export default authDirective;
