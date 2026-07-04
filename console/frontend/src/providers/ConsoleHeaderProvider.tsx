import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type ConsoleHeaderContextValue = {
  breadcrumbOverrideLabel: ReactNode | null;
  setBreadcrumbOverrideLabel: (label: ReactNode | null) => void;
  headerActions: ReactNode | null;
  setHeaderActions: (actions: ReactNode | null) => void;
};

const ConsoleHeaderContext = createContext<ConsoleHeaderContextValue | null>(
  null,
);

export function ConsoleHeaderProvider({ children }: { children: ReactNode }) {
  const [breadcrumbOverrideLabel, setBreadcrumbOverrideLabel] =
    useState<ReactNode | null>(null);
  const [headerActions, setHeaderActions] = useState<ReactNode | null>(null);

  return (
    <ConsoleHeaderContext
      value={{
        breadcrumbOverrideLabel,
        setBreadcrumbOverrideLabel,
        headerActions,
        setHeaderActions,
      }}
    >
      {children}
    </ConsoleHeaderContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConsoleHeader() {
  const ctx = useContext(ConsoleHeaderContext);
  if (!ctx) {
    throw new Error(
      'useConsoleHeader must be used within ConsoleHeaderProvider',
    );
  }
  return ctx;
}
