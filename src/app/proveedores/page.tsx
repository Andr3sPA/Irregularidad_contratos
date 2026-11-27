import { ProcurementDirectory, type RouteQuery } from "@/components/procurement-directory";

export const metadata = { title: "Proveedores" };

export default function Page({ searchParams }: { searchParams: RouteQuery }) {
  return <ProcurementDirectory kind="proveedores" searchParams={searchParams} />;
}
