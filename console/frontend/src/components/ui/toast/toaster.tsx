'use client';

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast/toast';
import { useToast } from '@/components/ui/toast/useToast';
import { CheckCircleIcon, CircleAlertIcon } from 'lucide-react';

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        const icon = (() => {
          switch (props.variant) {
            case 'success':
              return <CheckCircleIcon className="size-4" />;
            case 'error':
              return <CircleAlertIcon className="size-5 text-red-70" />;
          }
        })();

        return (
          <Toast key={id} {...props}>
            <div className="grid grid-cols-[32px_1fr]">
              {icon}
              <div className="grid gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
