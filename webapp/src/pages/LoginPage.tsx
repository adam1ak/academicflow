import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { login } from "../api/auth"
import { useAuth } from "../context/AuthContext"
import { useError } from "../context/ErrorContext"
import InputField from "../components/ui/InputField"
import Button from "../components/ui/Button"

const loginSchema = z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters long"),
})

type LoginFormData = z.infer<typeof loginSchema>

function LoginPage() {
    const navigate = useNavigate()
    const { setIsLogged, refreshUser } = useAuth()
    const { showError } = useError()
    const [formError, setFormError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    })

    const handleLogin = async (data: LoginFormData) => {
        setFormError(null)
        try {
            await login(data.email, data.password)
            await refreshUser()
            setIsLogged(true)
            navigate("/dashboard")
        } catch (e: unknown) {
            const rawDetail = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
            const msg = Array.isArray(rawDetail)
                ? (rawDetail[0] as { msg?: string })?.msg || "Invalid credentials"
                : typeof rawDetail === "string"
                  ? rawDetail
                  : "Invalid credentials"
            setFormError(msg)
            showError(msg)
        }
    }

    return (
        <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] bg-paper text-ink">
            {/* Editorial Monograph left panel */}
            <aside className="bg-paper border-b lg:border-b-0 lg:border-r border-rule-strong px-6 py-8 lg:px-12 lg:py-10 flex flex-col justify-between gap-10">
                <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 bg-accent inline-block shrink-0" aria-hidden="true" />
                    <span className="font-serif text-[20px] font-medium tracking-[-0.01em] text-ink">
                        AcademicFlow
                    </span>
                </div>

                <div className="max-w-[460px]">
                    <h1 className="font-serif text-[32px] lg:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-ink mb-4">
                        Plan your semester around dependencies, not guesswork.
                    </h1>
                    <p className="text-[15px] text-ink-secondary leading-relaxed">
                        Model prerequisite chains as a directed graph, balance weekly study load on a semester timeline, and surface scheduling bottlenecks before exams collide.
                    </p>
                </div>

                <div className="border-t border-rule-strong pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                    <div>
                        <div className="font-mono text-[12px] text-ink-secondary">Graph</div>
                        <div className="font-medium text-ink">Prerequisite DAG &amp; cycles</div>
                    </div>
                    <div>
                        <div className="font-mono text-[12px] text-ink-secondary">Diagnostics</div>
                        <div className="font-medium text-ink">Automated conflict checks</div>
                    </div>
                    <div>
                        <div className="font-mono text-[12px] text-ink-secondary">Exports</div>
                        <div className="font-medium text-ink">iCal (.ics) &amp; A4 PDF</div>
                    </div>
                </div>
            </aside>

            {/* Top-anchored form column (tabs stay at exact vertical position) */}
            <main className="bg-surface flex flex-col items-center justify-start px-6 pt-12 pb-12 lg:pt-[16vh]">
                <div className="w-full max-w-[380px]">
                    <div className="grid grid-cols-2 border border-rule mb-6" role="tablist" aria-label="Authentication mode">
                        <span
                            role="tab"
                            aria-selected="true"
                            className="py-2.5 text-center text-[13.5px] font-medium bg-paper text-ink border-r border-rule shadow-[inset_0_-2px_0_var(--color-accent)]"
                        >
                            Sign in
                        </span>
                        <Link
                            to="/register"
                            role="tab"
                            aria-selected="false"
                            className="py-2.5 text-center text-[13.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
                        >
                            Create account
                        </Link>
                    </div>

                    {formError && (
                        <div
                            role="alert"
                            className="mb-4 px-3 py-2.5 border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger text-[13px] rounded-[2px]"
                        >
                            {formError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(handleLogin)} noValidate className="flex flex-col">
                        <InputField
                            id="login-email"
                            label="Email address"
                            type="email"
                            placeholder="test@example.com"
                            autoComplete="email"
                            errorMessage={errors.email?.message}
                            {...register("email")}
                        />

                        <InputField
                            id="login-password"
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            errorMessage={errors.password?.message}
                            {...register("password")}
                        />

                        <div className="mt-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Signing in…" : "Sign in"}
                            </Button>
                        </div>
                    </form>

                    <p className="mt-5 text-center text-[12.5px] text-ink-secondary">
                        Demo account:{" "}
                        <span className="font-mono text-ink">test@example.com</span> /{" "}
                        <span className="font-mono text-ink">Password123!</span>
                    </p>
                </div>
            </main>
        </div>
    )
}

export default LoginPage
