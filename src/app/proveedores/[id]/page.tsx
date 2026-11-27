import { ProcurementProfile } from "@/components/procurement-directory";
import { isPublicCode } from "@/lib/public-contract";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: isPublicCode(id) ? "Proveedor " + id : "Proveedores" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <ProcurementProfile kind="proveedores" id={id} />;
}
