import { useMemo } from 'react';
import {
  NavLink,
  Outlet,
  useMatches,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { Toaster } from '@/components/ui/toast/toaster';
import { cn } from '@/lib/utils';
import {
  Breadcrumb,
  type BreadcrumbItem,
} from '@/components/molecules/Breadcrumb';
import { ArrowLeft } from 'lucide-react';
import {
  ConsoleHeaderProvider,
  useConsoleHeader,
} from '@/providers/ConsoleHeaderProvider';

type RouteHandle = {
  title?: string;
  breadcrumb?: {
    label: string;
    to?: string;
  };
};

const ITEM_LIST_PATTERN = /\/items$/;

export default function ConsoleLayout() {
  return (
    <ConsoleHeaderProvider>
      <ConsoleLayoutInner />
    </ConsoleHeaderProvider>
  );
}

function ConsoleLayoutInner() {
  const matches = useMatches();
  const navigate = useNavigate();
  const location = useLocation();
  const { breadcrumbOverrideLabel, headerActions } = useConsoleHeader();

  const crumbs: BreadcrumbItem[] = matches.flatMap((m) => {
    const handle = (m.handle ?? {}) as RouteHandle;
    if (!handle.breadcrumb) return [];
    return [
      {
        label: handle.breadcrumb.label,
        to: handle.breadcrumb.to ?? m.pathname,
      },
    ];
  });

  const breadcrumbItems = useMemo(() => {
    if (!crumbs.length) return crumbs;
    if (!breadcrumbOverrideLabel) return crumbs;
    const next = [...crumbs];
    next[next.length - 1] = {
      ...next[next.length - 1],
      label: breadcrumbOverrideLabel,
    };
    return next;
  }, [crumbs, breadcrumbOverrideLabel]);

  // アイテム一覧はトップ扱いなので戻る矢印を出さない
  const isItemListTop = ITEM_LIST_PATTERN.test(location.pathname);

  return (
    <div className="min-h-screen grid grid-cols-[256px_1fr] bg-gray-pale">
      {/* Sidebar (full height from top) */}
      <aside className="sticky top-0 flex h-screen flex-col border-r bg-white shadow gap-4">
        <div className="flex h-[92px] flex-col items-center justify-center border-b">
          <p className="text-xl font-bold text-navy-100">myapp</p>
          <p className="mt-[5px] text-sm text-navy-100">管理コンソール</p>
        </div>

        <nav className="grid gap-1 px-2 pb-4">
          <NavLink
            to="/myapp/items"
            className={({ isActive }) =>
              cn(
                'rounded-md px-3 py-2 text-sm hover:bg-gray-10',
                isActive && 'bg-blue-5',
              )
            }
          >
            アイテム一覧
          </NavLink>
        </nav>
      </aside>

      {/* Main (header + content) */}
      <div className="min-w-0">
        <header className="sticky top-0 z-50 h-[72px] w-full border-b bg-white shadow">
          <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center px-8">
            <div className="col-span-2 flex items-center">
              {!isItemListTop && (
                <button
                  type="button"
                  aria-label="戻る"
                  className="mr-3 inline-flex size-8 items-center justify-center rounded-md hover:bg-gray-10"
                  onClick={() => {
                    // 履歴がないケースでは、サイドバーのデフォルト導線へフォールバック
                    if (window.history.length > 1) {
                      navigate(-1);
                      return;
                    }
                    navigate('/myapp/items');
                  }}
                >
                  <ArrowLeft className="size-5 text-navy-100" />
                </button>
              )}
              <Breadcrumb
                items={breadcrumbItems}
                variant="consoleHeader"
                className="text-md"
              />
            </div>
            <div className="col-start-3 flex justify-end">{headerActions}</div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>

      <Toaster />
    </div>
  );
}
