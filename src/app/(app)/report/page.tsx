import { getReportData } from "@/lib/actions/history.actions";
import { ReportView } from "@/components/history/ReportView";
import { getSession } from "@/lib/auth";

export default async function ReportPage() {
  const user = await getSession();
  if (!user) return null;

  const data = await getReportData();

  return <ReportView data={data} />;
}
