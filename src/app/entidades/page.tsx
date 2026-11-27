import { ProcurementDirectory, type RouteQuery } from "@/components/procurement-directory";

export const metadata = { title: "Entidades" };

export default function Page({ searchParams }: { searchParams: RouteQuery }) {
  return <ProcurementDirectory kind="entidades" searchParams={searchParams} />;
}
