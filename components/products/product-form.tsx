'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateProduct } from '@/hooks/use-products';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CloudCog, Loader2 } from 'lucide-react';

const formSchema = z.object({
    name_en: z.string().min(2, 'Name must be at least 2 characters'),
    description_en: z.string().optional(),
    price: z.coerce.number().min(0, 'Price must be positive'),
    stock_quantity: z.coerce.number().int().min(0, 'Stock must be non-negative'),
    category: z.string().min(1, 'Category is required'),
    image_url: z.string().url('Must be a valid URL').optional(),
});

import { useTenant } from '@/context/tenant-context';

// ... imports

interface ProductFormProps {
    tenantId?: string;
    onSuccess?: () => void;
}

export function ProductForm({ tenantId: propTenantId, onSuccess }: ProductFormProps) {
    const { tenantId: contextTenantId } = useTenant();
    const tenantId = propTenantId || contextTenantId;

    // console.log('propTenantId', propTenantId);
    // console.log('contextTenantId', contextTenantId);

    console.log('tenantId from product-form', tenantId);

    const createProduct = useCreateProduct();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema) as any,
        mode: 'onChange',
        defaultValues: {
            name_en: '',
            description_en: '',
            price: 0,
            stock_quantity: 0,
            category: '',
            image_url: '',
        },
    });

    // if (!tenantId) {
    //     console.error('ProductForm: No tenantId found');
    //     return null;
    // }

    async function onSubmit(values: z.infer<typeof formSchema>) {
        if (!tenantId) return;
        try {
            const payload = {
                name: values.name_en,
                price: values.price,
                quantity: values.stock_quantity,
                category: values.category,
                status: 'active' as const, // default status
                image: values.image_url,
            };
            await createProduct.mutateAsync({
                tenantId,
                product: payload,
            });
            form.reset();
            toast.success('Product created successfully');
            onSuccess?.();
        } catch (error) {
            toast.error('Failed to create product');
            console.error('Failed to create product:', error);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name_en"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Product Name</FormLabel>
                            <FormControl>
                                <Input placeholder="Product Name" autoFocus {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                                <Input placeholder="Category" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="description_en"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Product Description" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="stock_quantity"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Stock</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="0" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Image URL field */}
                    <FormField
                        control={form.control}
                        name="image_url"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Image URL</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://example.com/image.jpg" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <Button type="submit" className="w-full" disabled={!form.formState.isValid || createProduct.isPending}>
                    {createProduct.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Product
                </Button>
                {/* Reset button */}
                <Button type="button" variant="outline" className="w-full mt-2" onClick={() => form.reset()}>Reset</Button>
            </form>
        </Form >
    );
}