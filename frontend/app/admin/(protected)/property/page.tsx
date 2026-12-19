"use client";

import { useEffect, useState } from "react";
import { PropertyEditor } from "@/components/admin/PropertyEditor";

export default function EditPropertyPage() {
  const [propertyId, setPropertyId] = useState<number | undefined>();
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get("id"));
    if (Number.isInteger(id) && id > 0) setPropertyId(id);
  }, []);
  return <PropertyEditor propertyId={propertyId} />;
}
