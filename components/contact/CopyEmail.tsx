"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrated } from "@/hooks/useHydrated"
import styles from "./ContactSection.module.css"

export default function CopyEmail({ email }: { email: string }) {
  const hydrated = useHydrated()
  const [status, setStatus] = useState<"copied" | "failed" | null>(null)
  const copying = useRef(false)
  const dismissToast = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(dismissToast.current)
    }
  }, [])

  async function copy() {
    if (copying.current) return
    copying.current = true
    clearTimeout(dismissToast.current)
    setStatus(null)
    try {
      await navigator.clipboard.writeText(email)
      if (!mounted.current) return
      setStatus("copied")
      dismissToast.current = setTimeout(() => setStatus(null), 2500)
    } catch {
      if (mounted.current) setStatus("failed")
    } finally {
      copying.current = false
    }
  }

  return (
    <>
      {/* Without JavaScript the same pill shows the address as selectable text, so nothing shifts on hydration. */}
      {hydrated ? (
        <button type="button" className={styles.pill} aria-label={`Copy email address: ${email}`} onClick={copy}>
          {email}
        </button>
      ) : (
        <span className={`${styles.pill} ${styles.address}`}>{email}</span>
      )}
      <div role="status" className={styles.status}>
        {status === "copied" && (
          <p className={styles.toast}>
            Email copied<span className={styles.period}>.</span>
          </p>
        )}
        {status === "failed" && (
          <p className={styles.error}>
            Automatic copy failed. The address is <span className={styles.address}>{email}</span>.
          </p>
        )}
      </div>
    </>
  )
}
