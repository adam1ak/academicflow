import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { register as registerUserApi, login } from "../api/auth"
import { useAuth } from "../context/AuthContext"
import { useError } from "../context/ErrorContext"
import InputField from "../components/ui/InputField"
import Button from "../components/ui/Button"

const registerSchema = z.object({
    name: z.string().min(1, "Full name is required").max(100, "Name is too long"),
    email: z.string().email("Enter a valid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .regex(/\d/, "Password must contain at least one digit (0-9)")
        .regex(/[!@#$%^&*(),.?":{}|<>_+-]/, "Password must contain at least one special character"),
})

type RegisterFormData = z.infer<typeof registerSchema>

function RegisterPage() {
    const navigate = useNavigate()
    const { setIsLogged, refreshUser } = useAuth()
    const { showError } = useError()
    const [formError, setFormError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    })

    const handleRegister = async (data: RegisterFormData) => {
        setFormError(null)
        try {
            await registerUserApi(data.email, data.password, data.name)
            await login(data.email, data.password)
            await refreshUser()
            setIsLogged(true)
            navigate("/dashboard")
        } catch (error: unknown) {
            const rawDetail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
            const msg = Array.isArray(rawDetail)
                ? (rawDetail[0] as { msg?: string })?.msg || "Registration failed"
                : typeof rawDetail === "string"
                  ? rawDetail
                  : "Registration failed"
            setFormError(msg)
            showError(msg)
        }
    }

    return (
        <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] bg-paper text-ink">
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
                        Create an account to build prerequisite graphs, track exam deadlines, and export printable A4 schedules or iCalendar files.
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

            {/* Identical top offset to LoginPage so tabs never move vertically */}
            <main className="bg-surface flex flex-col items-center justify-start px-6 pt-12 pb-12 lg:pt-[16vh]">
                <div className="w-full max-w-[380px]">
                    <div className="grid grid-cols-2 border border-rule mb-6" role="tablist" aria-label="Authentication mode">
                        <Link
                            to="/login"
                            role="tab"
                            aria-selected="false"
                            className="py-2.5 text-center text-[13.5px] font-medium text-ink-secondary hover:text-ink border-r border-rule transition-colors"
                        >
                            Sign in
                        </Link>
                        <span
                            role="tab"
                            aria-selected="true"
                            className="py-2.5 text-center text-[13.5px] font-medium bg-paper text-ink shadow-[inset_0_-2px_0_var(--color-accent)]"
                        >
                            Create account
                        </span>
                    </div>

                    {formError && (
                        <div
                            role="alert"
                            className="mb-4 px-3 py-2.5 border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger text-[13px] rounded-[2px]"
                        >
                            {formError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(handleRegister)} noValidate className="flex flex-col">
                        <InputField
                            id="register-name"
                            label="Full name"
                            type="text"
                            placeholder="Ada Lovelace"
                            autoComplete="name"
                            errorMessage={errors.name?.message}
                            {...register("name")}
                        />

                        <InputField
                            id="register-email"
                            label="Email address"
                            type="email"
                            placeholder="ada@university.edu"
                            autoComplete="email"
                            errorMessage={errors.email?.message}
                            {...register("email")}
                        />

                        <InputField
                            id="register-password"
                            label="Password"
                            type="password"
                            placeholder="Min 8 chars, 1 digit, 1 symbol"
                            autoComplete="new-password"
                            errorMessage={errors.password?.message}
                            {...register("password")}
                        />

                        <div className="mt-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Creating account…" : "Create account"}
                            </Button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    )
}

export default RegisterPage
