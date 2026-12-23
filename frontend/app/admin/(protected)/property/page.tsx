"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PropertyEditor } from "@/components/admin/PropertyEditor";

function EditProperty() {
  const id = useSearchParams().get("id") ?? undefined;
  return <PropertyEditor key={id} propertyId={id} />;
}

export default function EditPropertyPage() {
  return <Suspense><EditProperty /></Suspense>;
}
