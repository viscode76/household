import { type FormEvent, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Home,
  KeyRound,
  Loader2,
  Mail,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import api from '@/utils/api'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: EASE_OUT,
      when: 'beforeChildren',
      staggerChildren: 0.06,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_OUT },
  },
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      'Unable to reach the server. Please check your connection and try again.'
    )
  }
  return 'Something went wrong while fetching your code. Please try again.'
}

function getSafeHref(rawHref: unknown): string {
  if (typeof rawHref !== 'string') return ''
  const trimmed = rawHref.trim()
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.href
      : ''
  } catch {
    return ''
  }
}

function Household() {
  const [email, setEmail] = useState('')
  const [choice, setChoice] = useState('household')
  const [otp, setOtp] = useState('')
  const [otpRunId, setOtpRunId] = useState(0)
  const [fetchedAt, setFetchedAt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorShakeKey, setErrorShakeKey] = useState(0)
  const [copied, setCopied] = useState(false)
  const [link, setLink] = useState('')
  const copyTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  const triggerError = (message: string) => {
    setError(message)
    setErrorShakeKey((prev) => prev + 1)
  }

  const handleGetCode = async (event: FormEvent<HTMLFormElement>) => {
    console.log("BACKEND_URL", import.meta.env.VITE_BACKEND_URL)
    event.preventDefault()

    const trimmedEmail = email.trim()
    const trimmedChoice = choice.trim() || 'household'

    if (!trimmedEmail) {
      triggerError('Please enter your email address.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerError('Please enter a valid email address.')
      return
    }

    setError('')
    setCopied(false)
    setLink('')
    setIsLoading(true)

    try {
      const response = await api.post('/hh', {
        email: trimmedEmail,
        choice: trimmedChoice,
      })

      const rawOtp = response?.data?.data?.OTP
      const trimmedOtp = rawOtp != null ? String(rawOtp).trim() : ''
      const safeHref = getSafeHref(response?.data?.data?.signinLink)
      const isSuccess = Boolean(response?.data?.success)
      const hasOtp = isSuccess && trimmedOtp !== ''
      const hasLink = isSuccess && safeHref !== ''

      if (hasOtp) {
        setOtp(trimmedOtp)
        setOtpRunId((prev) => prev + 1)
      } else {
        setOtp('')
      }

      if (hasLink) {
        setLink(safeHref)
      } else {
        setLink('')
      }

      if (hasOtp || hasLink) {
        setFetchedAt(
          new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        )
      } else {
        setFetchedAt('')
        triggerError('No verification code or activation link was found for that request.')
      }
    } catch (err) {
      triggerError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyOtp = async () => {
    if (!otp) return
    try {
      await navigator.clipboard.writeText(otp)
      setCopied(true)
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      triggerError('Could not copy to clipboard. Please copy the code manually.')
    }
  }

  const otpChars = otp.split('')

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-slate-50 px-4 py-10 flex items-center justify-center">
        {/* Subtle ambient gradient orbs */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-indigo-300/35 blur-3xl"
          animate={{ x: [0, 36, 0], y: [0, 24, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -bottom-32 h-[26rem] w-[26rem] rounded-full bg-violet-300/30 blur-3xl"
          animate={{ x: [0, -32, 0], y: [0, -28, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"
        />

        <motion.main
          layout
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ layout: { duration: 0.35, ease: EASE_OUT } }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-[0_24px_60px_-20px_rgba(67,56,202,0.18)] backdrop-blur-xl"
        >
          {/* Top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600" />

          <div className="p-6 sm:p-8">
            {/* Header */}
            <motion.div variants={itemVariants} className="mb-7 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.12 }}
                className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 ring-4 ring-indigo-50"
              >
                <KeyRound className="h-5 w-5" />
              </motion.div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Household
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Enter your email to retrieve your latest verification code.
              </p>
            </motion.div>

            {/* Form */}
            <form onSubmit={handleGetCode} noValidate className="space-y-4">
              <motion.div variants={itemVariants} className="space-y-1.5">
                <Label htmlFor="email" className="text-slate-700">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (error) setError('')
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(error && !email.trim())}
                    className="h-11 rounded-xl border-slate-200 bg-white pl-9.5 text-slate-900 shadow-xs transition-all placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="choice" className="text-slate-700">
                    Household
                  </Label>
                  <AnimatePresence>
                    {choice !== 'household' && (
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, x: 6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 6 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setChoice('household')}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative">
                  <Home className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="choice"
                    type="text"
                    value={choice}
                    onChange={(event) => setChoice(event.target.value)}
                    placeholder="household"
                    className="h-11 rounded-xl border-slate-200 bg-white pl-9.5 text-slate-900 shadow-xs transition-all placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                  />
                </div>
              </motion.div>

              {/* Inline error message */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    key={errorShakeKey}
                    role="alert"
                    initial={{ opacity: 0, y: -6, x: 0 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      x: [0, -6, 6, -4, 4, 0],
                    }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{
                      opacity: { duration: 0.2 },
                      y: { duration: 0.2, ease: EASE_OUT },
                      x: { duration: 0.35, ease: 'easeInOut' },
                    }}
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/90 px-3 py-2.5 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <motion.div variants={itemVariants} className="pt-1">
                <motion.div
                  whileHover={isLoading ? undefined : { scale: 1.01 }}
                  whileTap={isLoading ? undefined : { scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                >
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-indigo-600 text-sm font-medium text-white shadow-md shadow-indigo-500/20 transition-colors hover:bg-indigo-700 focus-visible:border-indigo-600 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isLoading ? (
                        <motion.span
                          key="loading"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Fetching code...
                        </motion.span>
                      ) : (
                        <motion.span
                          key="idle"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          Get Code
                          <ArrowRight className="h-4 w-4" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Button>
                </motion.div>
              </motion.div>
            </form>

            {/* Animated OTP Result */}
            <AnimatePresence mode="wait">
              {otp && (
                <motion.section
                  key={otpRunId}
                  aria-live="polite"
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="mt-6 rounded-2xl border border-indigo-100 bg-gradient-to-b from-indigo-50/80 to-slate-50/60 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                      <span className="text-xs font-medium tracking-wide text-slate-600 uppercase">
                        Verification Code
                      </span>
                    </div>

                    <motion.button
                      type="button"
                      onClick={handleCopyOtp}
                      whileTap={{ scale: 0.94 }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-indigo-200 hover:text-indigo-700"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="inline-flex items-center gap-1 text-emerald-600"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="inline-flex items-center gap-1"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>

                  {/* Staggered OTP character tiles */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {otpChars.map((char, index) => (
                      <motion.span
                        key={`${otpRunId}-${index}`}
                        initial={{ opacity: 0, y: 12, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 24,
                          delay: 0.06 + index * 0.05,
                        }}
                        className="flex h-12 min-w-10 items-center justify-center rounded-xl border border-indigo-200/80 bg-white px-2.5 font-mono text-2xl font-semibold text-slate-900 shadow-xs tabular-nums"
                      >
                        {char}
                      </motion.span>
                    ))}
                  </div>

                  {fetchedAt && (
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Fetched at {fetchedAt}
                    </p>
                  )}
                </motion.section>
              )}
            </AnimatePresence>

            {/* Activate Link Button (only shown when href is present) */}
            <AnimatePresence>
              {link && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="mt-4"
                >
                  <motion.a
                    href={link}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white shadow-md shadow-emerald-500/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-500/30"
                  >
                    Click to activate
                    <ExternalLink className="h-4 w-4" />
                  </motion.a>
                  {!otp && fetchedAt && (
                    <p className="mt-2.5 text-center text-xs text-slate-500">
                      Fetched at {fetchedAt}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.main>
      </div>
    </MotionConfig>
  )
}

export default Household
