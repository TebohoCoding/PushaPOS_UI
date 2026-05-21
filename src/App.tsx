import { Toaster } from "sonner";

import { AuthProvider } from "@/routes/auth-provider";
import { AppRouter } from "@/routes/app-router";

function App() {
  return (
    <AuthProvider>
      <AppRouter />
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default App;

