import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Toaster } from 'sonner';

export function StoreLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <p className="text-center text-gray-500 text-sm">
                &copy; 2025 E-Shop. All rights reserved.
            </p>
        </div>
      </footer>
      <Toaster position="top-right" />
    </div>
  );
}
