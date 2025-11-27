export const categories = [
    { id: "1", name: "Groceries", icon: "🥦" },
    { id: "2", name: "Electronics", icon: "📱" },
    { id: "3", name: "Fashion", icon: "👕" },
    { id: "4", name: "Home", icon: "🏠" },
    { id: "5", name: "Beauty", icon: "💄" },
    { id: "6", name: "Sports", icon: "⚽" },
    { id: "7", name: "Toys", icon: "🧸" },
    { id: "8", name: "Books", icon: "📚" },
];

export type Product = {
    id: string;
    name: string;
    price: number;
    originalPrice: number;
    rating: number;
    reviews: number;
    image: string;
    category: string;
    isNew: boolean;
    inStock: boolean;
};


export const products = [
    {
        id: "1",
        name: "Fresh Organic Bananas",
        price: 4.99,
        originalPrice: 6.99,
        rating: 4.5,
        reviews: 120,
        image: "/placeholder.svg?height=200&width=200",
        category: "Groceries",
        isNew: true,
        inStock: true,
    },
    {
        id: "2",
        name: "Wireless Headphones",
        price: 89.99,
        originalPrice: 129.99,
        rating: 4.8,
        reviews: 450,
        image: "/placeholder.svg?height=200&width=200",
        category: "Electronics",
        isNew: false,
        inStock: true,
    },
    {
        id: "3",
        name: "Cotton T-Shirt",
        price: 19.99,
        originalPrice: 24.99,
        rating: 4.2,
        reviews: 85,
        image: "/placeholder.svg?height=200&width=200",
        category: "Fashion",
        isNew: true,
        inStock: true,
    },
    {
        id: "4",
        name: "Smart Watch",
        price: 199.99,
        originalPrice: 249.99,
        rating: 4.9,
        reviews: 320,
        image: "/placeholder.svg?height=200&width=200",
        category: "Electronics",
        isNew: false,
        inStock: false,
    },
];

export const featuredProducts = products;
export const specialOffers = products.slice(0, 2);
export const relatedProducts = products.slice(1, 4);
