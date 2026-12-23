import { PropertyEditor } from "@/components/admin/PropertyEditor";

export default async function EditPropertyPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <PropertyEditor propertyId={id} />;
}
