import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import router from './router'
import { RouterProvider } from "react-router"
import { LanguageProvider } from './contexts/LanguageContext'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>
  )
};