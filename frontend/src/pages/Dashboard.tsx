export function Dashboard() {
    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Dashboard</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Overview of the E-commerce system.</p>
            </div>
            <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Placeholder stats */}
                    <div className="bg-indigo-50 overflow-hidden rounded-lg shadow">
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Products</dt>
                            <dd className="mt-1 text-3xl font-semibold text-indigo-900">--</dd>
                        </div>
                    </div>
                     <div className="bg-green-50 overflow-hidden rounded-lg shadow">
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Orders</dt>
                            <dd className="mt-1 text-3xl font-semibold text-green-900">--</dd>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
