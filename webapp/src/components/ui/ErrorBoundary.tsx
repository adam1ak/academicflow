import { Component, ErrorInfo, ReactNode } from "react"
import Button from "./Button"

interface Props {
    children: ReactNode
}

interface State {
    hasError: boolean
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
    }

    public static getDerivedStateFromError(): State {
        return { hasError: true }
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error caught by AcademicFlow ErrorBoundary:", error, errorInfo)
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-dvh flex flex-col justify-center items-center bg-paper p-6 text-center">
                    <div className="max-w-md w-full p-8 bg-surface border border-rule-strong rounded-[2px]">
                        <h1 className="font-serif text-[24px] font-medium text-ink mb-2">
                            Something went wrong
                        </h1>
                        <p className="text-ink-secondary text-[13.5px] mb-6 leading-relaxed">
                            The application encountered an unexpected runtime error. Your saved study plans remain intact.
                        </p>
                        <Button onClick={() => window.location.reload()}>
                            Reload application
                        </Button>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}

export default ErrorBoundary
