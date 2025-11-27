"use client"

import { useEffect, useState } from "react"
import { WelcomeStep } from "./steps/welcome-step"
import { StoreDetailsStep } from "./steps/store-details-step"
import { SubdomainStep } from "./steps/subdomain-step"
import { InventoryStep } from "./steps/inventory-step"
import { PaymentStep } from "./steps/payment-step"
import { CompleteStep } from "./steps/complete-step"
import { useTenant } from "@/context/tenant-context"
import { CloudCog } from "lucide-react"

export type StoreData = {
  storeName: string
  storeType: string
  phone: string
  email: string
  subdomain: string
  inventoryMethod: string
  paymentMethods: {
    cash: boolean
    bkash: boolean
    card: boolean
    bankTransfer: boolean
  }
}

const initialStoreData: StoreData = {
  storeName: "",
  storeType: "",
  phone: "",
  email: "",
  subdomain: "",
  inventoryMethod: "",
  paymentMethods: {
    cash: true,
    bkash: false,
    card: false,
    bankTransfer: false,
  },
}


export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0)
  const [storeData, setStoreData] = useState<StoreData>(initialStoreData)
  const [isSubmitting, setIsSubmitting] = useState(false)


  const { tenantId, isLoading, error } = useTenant()

  console.log('tenantId', tenantId)

  const updateStoreData = (data: Partial<StoreData>) => {
    setStoreData((prev) => ({ ...prev, ...data }))
  }

  const submitStoreData = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(storeData),
      })

      if (!response.ok) {
        throw new Error("Failed to create store")
      }

      const result = await response.json()
      console.log('✅ Onboarding complete, tenant created:', result.tenantId)

      // CRITICAL: Refresh session to get updated user_metadata
      // The server just updated user.user_metadata.tenant_id, but the client
      // session is stale. We need to refresh it to get the updated metadata.
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()
      const { data: { session }, error: refreshError } = await supabase.auth.refreshSession()

      if (refreshError) {
        console.error('❌ Error refreshing session:', refreshError)
      } else {
        console.log('✅ Session refreshed, user_metadata.tenant_id:', session?.user?.user_metadata?.tenant_id)
      }

      // Move to complete step
      setCurrentStep(5)
    } catch (error) {
      console.error("Error submitting store data:", error)
      // You might want to show a toast error here
    } finally {
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (currentStep === 4) {
      // If we are on the payment step (index 4), submit data before moving to complete step (index 5)
      submitStoreData()
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, 5))
    }
  }
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0))

  console.log(storeData)

  const steps = [
    <WelcomeStep key="welcome" onNext={nextStep} />,
    <StoreDetailsStep
      key="store-details"
      data={storeData}
      onUpdate={updateStoreData}
      onNext={nextStep}
      onBack={prevStep}
    />,
    <SubdomainStep key="subdomain" data={storeData} onUpdate={updateStoreData} onNext={nextStep} onBack={prevStep} />,
    <InventoryStep key="inventory" data={storeData} onUpdate={updateStoreData} onNext={nextStep} onBack={prevStep} />,
    <PaymentStep
      key="payment"
      data={storeData}
      onUpdate={updateStoreData}
      onNext={nextStep}
      onBack={prevStep}
      isSubmitting={isSubmitting} // Pass loading state if PaymentStep supports it
    />,
    <CompleteStep key="complete" data={storeData} />,
  ]

  return <div className="min-h-screen flex flex-col">{steps[currentStep]}</div>
}
