import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import type { Renglon } from "@/lib/dominio/tipos";
import type { ServicioDelMes } from "@/lib/dominio/servicios";
import { fechaLegible, medioDePago, nombrePeriodo, numeroRecibo, pesos } from "@/lib/formato";
import { textoDelServicio, type DatosDocumento } from "./datos";

const GRIS = "#475569";
const TEXTO = "#0f172a";
const BORDE = "#cbd5e1";
const ROJO = "#b91c1c";
const VERDE = "#047857";

const e = StyleSheet.create({
  pagina: { padding: 48, fontSize: 10, fontFamily: "Helvetica", color: TEXTO },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: BORDE,
    paddingBottom: 12,
  },
  titulo: { fontSize: 20, fontFamily: "Helvetica-Bold" },
  gris: { color: GRIS },
  negrita: { fontFamily: "Helvetica-Bold" },
  parrafo: { marginTop: 12, lineHeight: 1.4 },
  renglon: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: BORDE,
  },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderTopWidth: 1.5,
    borderTopColor: GRIS,
    fontFamily: "Helvetica-Bold",
  },
  seccion: { marginTop: 16 },
  rotulo: { fontSize: 8, fontFamily: "Helvetica-Bold", color: GRIS, marginBottom: 4 },
  fila: { flexDirection: "row", justifyContent: "space-between", marginBottom: 3 },
  pie: {
    marginTop: 28,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: BORDE,
    borderTopStyle: "dashed",
    textAlign: "right",
    fontSize: 8,
    color: GRIS,
  },
});

function Detalle({ renglones, total }: { renglones: Renglon[]; total: number }) {
  return (
    <View style={e.seccion}>
      {renglones.map((r, i) => (
        <View key={i} style={e.renglon}>
          <Text>{r.descripcion}</Text>
          <Text>{pesos(r.monto)}</Text>
        </View>
      ))}
      <View style={e.total}>
        <Text>Total del mes</Text>
        <Text>{pesos(total)}</Text>
      </View>
    </View>
  );
}

function Servicios({ servicios }: { servicios: ServicioDelMes[] }) {
  if (servicios.length === 0) return null;
  return (
    <View style={e.seccion}>
      <Text style={e.rotulo}>SERVICIOS DEL MES (LOS PAGA EL INQUILINO DIRECTO)</Text>
      {servicios.map(({ servicio, estado }) => (
        <View key={servicio.id} style={e.fila}>
          <Text>{servicio.nombre}</Text>
          <Text style={estado.tipo === "debe" ? { color: ROJO, fontFamily: "Helvetica-Bold" } : {}}>
            {textoDelServicio(estado)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function FilaSaldo({ saldo }: { saldo: number }) {
  return (
    <View style={[e.total, { borderTopWidth: 0.5, borderTopColor: BORDE }]}>
      <Text>Saldo</Text>
      <Text style={{ color: saldo > 0 ? ROJO : VERDE }}>
        {saldo > 0 ? `debe ${pesos(saldo)}` : "saldado"}
      </Text>
    </View>
  );
}

/*
  La hoja o el recibo como PDF, para descargarlo y mandarlo por WhatsApp. Es lo
  mismo que se ve en pantalla (EnPantalla.tsx): si cambia uno, cambiar el otro.
*/
export function DocumentoPdf(datos: DatosDocumento) {
  const { local, locatario, propietario } = datos;
  const esRecibo = datos.tipo === "recibo";
  const periodo = esRecibo ? datos.recibo.periodo : datos.hoja.periodo;
  const vence = esRecibo ? datos.recibo.fechaVencimiento : datos.hoja.fechaVencimiento;
  const titulo = esRecibo ? `Recibo ${numeroRecibo(datos.recibo.numero)}` : "Liquidación";

  return (
    <Document title={titulo}>
      <Page size="A4" style={e.pagina}>
        <View style={e.cabecera}>
          <View>
            <Text style={e.titulo}>{esRecibo ? "RECIBO" : "LIQUIDACIÓN"}</Text>
            {esRecibo && <Text style={e.gris}>{numeroRecibo(datos.recibo.numero)}</Text>}
          </View>
          <Text style={e.gris}>
            {esRecibo
              ? `Fecha ${fechaLegible(datos.recibo.fecha)}`
              : `Emitida el ${fechaLegible(datos.hoja.fechaEmision)}`}
          </Text>
        </View>

        <Text style={e.parrafo}>
          {esRecibo ? "Recibí de " : "Liquidación para "}
          <Text style={e.negrita}>{locatario?.razonSocial ?? "—"}</Text>
          {locatario?.cuit ? ` (CUIT ${locatario.cuit})` : ""} por cuenta y orden de{" "}
          <Text style={e.negrita}>{propietario?.nombre ?? "—"}</Text>.
        </Text>
        <Text style={[e.gris, { marginTop: 2 }]}>
          {local.codigo} · {NOMBRE_TIPO[local.tipo]}
          {local.direccion ? ` · ${local.direccion}` : ""} · {nombrePeriodo(periodo)} · vence el{" "}
          {fechaLegible(vence)}
        </Text>

        {esRecibo ? (
          <>
            <Text style={e.parrafo}>
              la suma de <Text style={e.negrita}>{pesos(datos.recibo.monto)}</Text> en{" "}
              {medioDePago(datos.recibo.medio).toLowerCase()}, a cuenta de la liquidación de{" "}
              {nombrePeriodo(datos.recibo.periodo)}.
            </Text>
            <Detalle renglones={datos.recibo.renglones} total={datos.recibo.total} />
            <View style={e.seccion}>
              {datos.recibo.pagadoAntes > 0 && (
                <View style={e.fila}>
                  <Text>Pagado antes</Text>
                  <Text>{pesos(datos.recibo.pagadoAntes)}</Text>
                </View>
              )}
              <View style={e.fila}>
                <Text>Este pago</Text>
                <Text>{pesos(datos.recibo.monto)}</Text>
              </View>
              <FilaSaldo saldo={datos.recibo.saldoDespues} />
            </View>
            <Servicios servicios={datos.recibo.servicios} />
          </>
        ) : (
          <>
            <Detalle renglones={datos.hoja.renglones} total={datos.hoja.total} />
            {datos.hoja.recibos.length > 0 ? (
              <View style={e.seccion}>
                <Text style={e.rotulo}>PAGOS</Text>
                {datos.hoja.recibos.map((p) => (
                  <View key={p.id} style={e.fila}>
                    <Text>
                      {fechaLegible(p.fecha)} · {medioDePago(p.medio)} · Recibo {numeroRecibo(p.numero)}
                    </Text>
                    <Text>{pesos(p.monto)}</Text>
                  </View>
                ))}
                <FilaSaldo saldo={datos.hoja.saldo} />
              </View>
            ) : (
              <Text style={[e.seccion, e.negrita]}>
                Vence el {fechaLegible(datos.hoja.fechaVencimiento)}. Total a pagar{" "}
                {pesos(datos.hoja.total)}.
              </Text>
            )}
            <Servicios servicios={datos.hoja.servicios} />
          </>
        )}

        <Text style={e.pie}>ORIGINAL · INQUILINO</Text>
      </Page>
    </Document>
  );
}
