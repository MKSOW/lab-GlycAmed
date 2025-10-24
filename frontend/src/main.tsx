import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { useAuth } from "./features/auth/useAuth";

function Root(){
  const { hydrate } = useAuth();
  React.useEffect(()=>{ hydrate(); },[]);
  return <App/>;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Root/></React.StrictMode>
);
