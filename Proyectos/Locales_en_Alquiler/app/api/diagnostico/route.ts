// Ruta de diagnostico temporal.
//
// Sirve para verificar que las variables de entorno de Supabase estan bien
// cargadas, tanto en local como en Vercel. No expone ningun valor secreto:
// solo dice si la variable esta presente y si la conexion responde.
//
// Borrar cuando el sistema ya tenga pantallas que hablen con la base.

export const dynamic = "force-dynamic";

type Chequeo = {
  variable: string;
  estado: "presente" | "FALTA";
  pista?: string;
};

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const variables: Chequeo[] = [
    {
      variable: "NEXT_PUBLIC_SUPABASE_URL",
      estado: url ? "presente" : "FALTA",
      // La URL no es secreta: viaja al navegador de todas formas.
      pista: url,
    },
    {
      variable: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      estado: publishable ? "presente" : "FALTA",
      pista: publishable ? `${publishable.slice(0, 18)}...` : undefined,
    },
  ];

  const faltantes = variables.filter((v) => v.estado === "FALTA");

  if (faltantes.length > 0) {
    return Response.json(
      {
        ok: false,
        problema: "Faltan variables de entorno",
        variables,
        queHacer:
          "En Vercel: Settings > Environment Variables. Despues de agregarlas hay " +
          "que hacer Redeploy, no se aplican solas. En local: crear .env.local a " +
          "partir de .env.example.",
      },
      { status: 500 },
    );
  }

  // Si la key es valida, este endpoint responde 200. Si esta mal, 401. Eso
  // es lo que queremos distinguir. La app ya no usa la secret key: entra con
  // la sesion de cada cuenta (bloque E).
  try {
    const respuesta = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: publishable! },
      cache: "no-store",
    });

    if (respuesta.ok) {
      return Response.json({
        ok: true,
        mensaje: "Las dos variables estan cargadas y Supabase responde.",
        variables,
      });
    }

    return Response.json(
      {
        ok: false,
        problema: `Supabase respondio ${respuesta.status}`,
        variables,
        queHacer:
          respuesta.status === 401
            ? "La NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY es invalida. Copiala de nuevo " +
              "desde Project Settings > API Keys > Publishable key."
            : "Revisar que NEXT_PUBLIC_SUPABASE_URL sea la Project URL correcta.",
      },
      { status: 500 },
    );
  } catch (error) {
    return Response.json(
      {
        ok: false,
        problema: "No se pudo conectar con Supabase",
        variables,
        detalle: error instanceof Error ? error.message : String(error),
        queHacer:
          "Verificar que NEXT_PUBLIC_SUPABASE_URL sea correcta y que el proyecto " +
          "de Supabase no este pausado por inactividad.",
      },
      { status: 500 },
    );
  }
}
