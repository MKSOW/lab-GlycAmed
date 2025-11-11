import { RouterProvider } from "react-router-dom";
import { router } from "./app/routes";
import React from "react";
import { useAuth } from "./features/auth/useAuth";

function Hydrator({ children }: { children: React.ReactNode }) {
  const { hydrate } = useAuth();

  React.useEffect(() => {
    // On attrape toute erreur de /api/authm/e 
    (async () => {
      try {
        await hydrate();
      } catch {
        //
      }
    })();
  }, [hydrate]);

  return <>{children}</>;
}

export default function App() {
  return (
    <Hydrator>
      <RouterProvider router={router} />
    </Hydrator>
  );
}
