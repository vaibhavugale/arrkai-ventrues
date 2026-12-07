"use client";

import { useParams } from "next/navigation";
import { EditUserForm } from "@/components/pages/users/EditUserForm";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  return <EditUserForm userId={id} />;
}

