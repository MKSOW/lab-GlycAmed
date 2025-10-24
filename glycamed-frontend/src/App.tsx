// src/App.tsx
import { RouterProvider } from "react-router-dom";
import { router } from "./app/routes";
export default function App(){ return <RouterProvider router={router}/>; }

// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { useAuth } from "./features/auth/useAuth";

function Root(){
  const { hydrate } = useAuth();
  React.useEffect(()=>{ hydrate(); },[]);
}

ReactDOM.createRoot(document.getElementById("root")!).render(<Root/>);
