import { Suspense } from 'react';

import { OrderList } from '@/feature/orders/ui/OrderList';

export default function OrdersPage() {
  return (
    <Suspense>
      <OrderList />
    </Suspense>
  );
}
