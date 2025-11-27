import Link from "next/link"
import { User, Package, Heart, MapPin, CreditCard, Settings, HelpCircle, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StoreHeader } from "@/components/storefront/store-header"
import { BottomNav } from "@/components/storefront/bottom-nav"

const menuItems = [
  { icon: Package, label: "My Orders", href: "/account/orders" },
  { icon: Heart, label: "Wishlist", href: "/account/wishlist" },
  { icon: MapPin, label: "Addresses", href: "/account/addresses" },
  { icon: CreditCard, label: "Payment Methods", href: "/account/payments" },
  { icon: Settings, label: "Settings", href: "/account/settings" },
  { icon: HelpCircle, label: "Help & Support", href: "/help" },
]

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <StoreHeader />

      <main className="px-4 py-6 md:px-6">
        <div className="mx-auto max-w-md">
          {/* Profile Section */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <User className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-xl font-bold">Welcome, Guest</h1>
            <p className="text-sm text-muted-foreground">Sign in to access your orders and wishlist</p>
            <div className="mt-4 flex gap-3">
              <Button>Sign In</Button>
              <Button variant="outline">Create Account</Button>
            </div>
          </div>

          {/* Menu Items */}
          <div className="space-y-1 rounded-xl bg-card p-2 shadow-sm">
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-muted"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Sign Out */}
          <Button
            variant="ghost"
            className="mt-4 w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
