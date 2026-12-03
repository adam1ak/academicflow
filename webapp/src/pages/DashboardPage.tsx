import AppNavbar from "../components/layout/AppNavbar"
import { DashboardShell } from "../components/dashboard"
import DashboardMainView from "../components/dashboard/main/DashboardMainView"
import { DashboardViewProvider } from "../context/DashboardViewContext"

function DashboardPage() {
    return (
        <DashboardViewProvider>
            <DashboardShell
                navbar={<AppNavbar />}
                mainContent={<DashboardMainView />}
            />
        </DashboardViewProvider>
    )
}

export default DashboardPage
