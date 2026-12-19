import { notFound } from "next/navigation";
import { PropertyEditor } from "@/components/admin/PropertyEditor";

type Props = { params: Promise<{ id: string }> };

export default async function EditPropertyPage({ params }: Props) {
  const { id } = await params;
  const propertyId = Number(id);
  if (!Number.isInteger(propertyId) || propertyId <= 0) notFound();
  return <PropertyEditor propertyId={propertyId} />;
}
