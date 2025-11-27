'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateCustomer } from '@/hooks/use-customers';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
    phone: z.string().min(11, 'Phone number must be at least 11 digits'),
});

import { useTenant } from '@/context/tenant-context';

// ... imports

interface CustomerFormProps {
    tenantId?: string;
    onSuccess?: () => void;
}

export function CustomerForm({ tenantId: propTenantId, onSuccess }: CustomerFormProps) {
    const { tenantId: contextTenantId } = useTenant();
    const tenantId = propTenantId || contextTenantId;

    const createCustomer = useCreateCustomer();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
        },
    });

    if (!tenantId) {
        console.error('CustomerForm: No tenantId found');
        return null;
    }

    async function onSubmit(values: z.infer<typeof formSchema>) {
        if (!tenantId) return;
        try {
            await createCustomer.mutateAsync({
                tenantId,
                customer: values,
            });
            form.reset();
            onSuccess?.();
        } catch (error) {
            console.error('Failed to create customer:', error);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input placeholder="John Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                                <Input placeholder="01XXXXXXXXX" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email (Optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="john@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full" disabled={createCustomer.isPending}>
                    {createCustomer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Customer
                </Button>
            </form>
        </Form>
    );
}
