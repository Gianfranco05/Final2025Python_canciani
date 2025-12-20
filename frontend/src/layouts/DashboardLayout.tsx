import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Toaster } from 'sonner';

export function DashboardLayout() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200 flex-shrink-0">
           <h2 className="text-lg font-semibold text-gray-800">Administrator Panel</h2>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <Outlet />
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
