import { toast } from "sonner";

/**
 * Small helper that keeps toast copy/motion consistent across the CMS.
 * Sonner already animates slide+fade at ~200ms which matches our motion budget.
 */
export const notify = {
  success(message: string, description?: string) {
    toast.success(message, { description, duration: 2400 });
  },
  error(message: string, description?: string) {
    toast.error(message, { description, duration: 4000 });
  },
  info(message: string, description?: string) {
    toast(message, { description, duration: 2400 });
  },
};
