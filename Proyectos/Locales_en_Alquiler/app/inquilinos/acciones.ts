"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { avisar } from "@/lib/aviso";
import { actualizarLocatario } from "@/lib/db/comandos";

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

export async function editarInquilino(formData: FormData): Promise<void> {
  const id = texto(formData, "locatarioId");
  const datos = {
    razonSocial: texto(formData, "razonSocial"),
    cuit: texto(formData, "cuit"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
  };
  if (!datos.razonSocial) {
    redirect(`/inquilinos/${id}?error=${encodeURIComponent("Poné el nombre o la razón social.")}`);
  }

  await actualizarLocatario(id, datos);
  await avisar("Se guardaron los datos del inquilino.");
  revalidatePath("/", "layout");
  redirect(`/inquilinos/${id}`);
}
