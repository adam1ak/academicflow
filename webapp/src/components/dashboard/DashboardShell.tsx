import { ReactNode } from "react"
import { AdvisorPanel } from "../AdvisorPanel"
import { ContextStrip } from "./ContextStrip"

interface DashboardShellProps {
    navbar: ReactNode
    mainContent: ReactNode
    sidebarContent?: ReactNode
}

export function DashboardShell({ navbar, mainContent }: DashboardShellProps) {
    return (
        <div id="app" className="h-dvh w-full flex flex-col overflow-hidden bg-paper text-ink">
            {navbar}
            <ContextStrip />
            <div className="flex-1 min-h-0 flex overflow-hidden relative">
                <div className="flex-1 min-w-0 min-h-0 h-full overflow-y-auto overflow-x-hidden">
                    {mainContent}
                </div>
                <AdvisorPanel />
            </div>
        </div>
    )
}
