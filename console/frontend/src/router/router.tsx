import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router-dom';
import { AuthPage } from '@/pages/auth/AuthPage';
import { RequireAuth } from '@/auth/RequireAuth';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ItemListPage } from '@/pages/item/list/ItemListPage';
import { ItemNewPage } from '@/pages/item/detail/new/ItemNewPage';
import { ItemDetailPage } from '@/pages/item/detail/edit/ItemDetailPage';
import ConsoleLayout from '@/components/layouts/ConsoleLayout';

const APP_ROOT = '/myapp';

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path={APP_ROOT}>
      <Route path="auth" element={<AuthPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<ConsoleLayout />}>
          <Route
            path="items"
            element={<ItemListPage />}
            handle={{
              title: 'アイテム一覧',
              breadcrumb: { label: 'アイテム一覧' },
            }}
          />
          <Route
            path="items/new"
            element={<ItemNewPage />}
            handle={{
              title: '新しいアイテム',
              breadcrumb: { label: '新しいアイテム' },
            }}
          />
          <Route
            path="items/:itemId"
            element={<ItemDetailPage />}
            handle={{
              title: 'アイテム詳細',
              breadcrumb: { label: '詳細' },
            }}
          />
        </Route>
      </Route>

      <Route path="404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>,
  ),
);
