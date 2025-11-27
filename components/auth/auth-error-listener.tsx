"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export function AuthErrorListener() {
    const router = useRouter()

    useEffect(() => {
        // Check for hash parameters (Supabase sometimes returns errors in hash)
        const hash = window.location.hash
        if (!hash) return

        // Parse hash parameters
        const params = new URLSearchParams(hash.substring(1)) // Remove the '#'
        const error = params.get("error")
        const errorDescription = params.get("error_description")
        const errorCode = params.get("error_code")

        if (error) {
            // Redirect to login with error details
            const loginUrl = new URL("/login", window.location.origin)
            loginUrl.searchParams.set("error", errorDescription || error)
            if (errorCode) {
                loginUrl.searchParams.set("code", errorCode)
            }

            router.replace(loginUrl.toString())
        }
    }, [router])

    return null
}
