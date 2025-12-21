import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productService } from '../../api/services';
import { ProductCard } from '../../components/ProductCard';
import { ArrowRight } from 'lucide-react';

export function Home() {
    const { data: products = [], isLoading } = useQuery({
        queryKey: ['products_featured'],
        queryFn: async () => {
            const all = await productService.getAll();
            return all.slice(0, 4); // Show top 4
        }
    });

    return (
        <div className="space-y-12">
            <section className="text-center py-12 bg-indigo-700 rounded-2xl text-white">
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                    Welcome to E-Shop
                </h1>
                <p className="mt-6 max-w-md mx-auto text-lg text-indigo-100 sm:text-xl md:mt-8 md:max-w-3xl">
                    Discover amazing products at unbeatable prices.
                </p>
                <div className="mt-10 flex justify-center">
                    <Link
                        to="/shop"
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-white hover:bg-indigo-50 md:py-4 md:text-lg md:px-10"
                    >
                        Shop Now
                    </Link>
                </div>
            </section>

            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">Featured Products</h2>
                    <Link to="/shop" className="text-indigo-600 hover:text-indigo-500 flex items-center">
                        View all <ArrowRight className="ml-1 w-4 h-4"/>
                    </Link>
                </div>

                {isLoading ? (
                    <div>Loading...</div>
                ) : (
                    <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 lg:grid-cols-4 xl:gap-x-8">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
