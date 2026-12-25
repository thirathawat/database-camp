import { useState } from 'react';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import SessionProvider from 'modules/api/components/SessionProvider';
import routes from 'modules/root/routes';

export default function App() {
  const [router] = useState(() => createBrowserRouter(routes));

  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
