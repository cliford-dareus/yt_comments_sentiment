import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listFailedJobs } from "@/lib/analysis-job";
import { getDashboardOverview } from "./_actions/get-dashboard-overview";
import OverviewDashboard from "./_components/overview-dashboard";

const Dashboard = async () => {
  const user = await getUser();

  if (!user) {
    return redirect("/auth");
  }

  const [overview, failedJobs] = await Promise.all([
    getDashboardOverview(user.id),
    listFailedJobs(user.id, 8),
  ]);

  const firstName =
    user.fullName?.trim().split(/\s+/)[0] ||
    user.email?.split("@")[0] ||
    "there";

  return (
    <OverviewDashboard
      firstName={firstName}
      overview={overview}
      failedJobs={failedJobs.map((j) => ({
        ...j,
        createdAt: j.createdAt?.toISOString?.() ?? String(j.createdAt),
        updatedAt: j.updatedAt?.toISOString?.() ?? String(j.updatedAt),
      }))}
    />
  );
};

export default Dashboard;
