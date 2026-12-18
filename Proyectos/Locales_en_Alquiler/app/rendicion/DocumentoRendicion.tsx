import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Propietario, Rendicion } from "@/lib/dominio/tipos";
import type { RendicionPagada } from "@/lib/dominio/rendicion";
import { fechaLegible, medioDePago, nombrePeriodo, pesos, porcentaje } from "@/lib/formato";

const GRIS = "#475569";
const BORDE = "#cbd5e1";

const e = StyleSheet.create({
  pagina: { padding: 48, fontSize: 10, fontFamily: "Helvetica", color: "#0f172a" },
  titulo: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  gris: { color: GRIS },
  seccion: { marginTop: 16 },
  rotulo: { fontSize: 8, fontFamily: "Helvetica-Bold", color: GRIS, marginBottom: 4 },
  fila: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3, borderBottomWidth: 0.5, borderBottomColor: BORDE },
  celda: { width: "25%", textAlign: "right" },
  primera: { width: "25%" },
  total: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, paddingTop: 6, borderTopWidth: 1.5, borderTopColor: GRIS, fontFamily: "Helvetica-Bold", fontSize: 12 },
  nombre: { width: "24%" },
  columna: { width: "16%", textAlign: "right" },
  estado: { width: "12%", textAlign: "right", fontSize: 8, color: GRIS },
  negrita: { fontFamily: "Helvetica-Bold" },
  sello: { marginTop: 16, padding: 8, backgroundColor: "#ecfdf5", color: "#047857", fontFamily: "Helvetica-Bold" },
});

function Linea({ texto, monto }: { texto: string; monto: number }) {
  return (
    <View style={e.fila}>
      <Text>{texto}</Text>
      <Text>{pesos(monto)}</Text>
    </View>
  );
}

type DatosRendicion = {
  administracion: string;
  propietario: Propietario;
  periodo: string;
  rendicion: Rendicion;
  pagada: RendicionPagada | null;
  /** "el alquiler cobrado" o "lo cobrado". */
  sobre: string;
};

/** La rendicion de un propietario, para descargarla y mandarsela. */
export function DocumentoRendicion(datos: DatosRendicion) {
  return (
    <Document title={`Rendición ${nombrePeriodo(datos.periodo)} · ${datos.propietario.nombre}`}>
      <PaginaRendicion {...datos} />
    </Document>
  );
}

/*
  Las rendiciones de todos los propietarios del mes en un solo PDF: una hoja
  de resumen con el neto de cada uno y despues una hoja por propietario, igual
  a la que se descarga sola.
*/
export function DocumentoRendiciones({
  administracion,
  periodo,
  rendiciones,
}: {
  administracion: string;
  periodo: string;
  rendiciones: Omit<DatosRendicion, "administracion" | "periodo">[];
}) {
  const numeros = rendiciones.map((r) => r.pagada ?? r.rendicion);
  const total = (campo: "totalCobrado" | "cobradoMesesAnteriores" | "totalGastos" | "comision" | "netoAlDuenio") =>
    numeros.reduce((s, n) => s + n[campo], 0);
  return (
    <Document title={`Rendiciones ${nombrePeriodo(periodo)}`}>
      <Page size="A4" style={e.pagina}>
        <Text style={e.titulo}>Rendiciones de {nombrePeriodo(periodo)}</Text>
        <Text style={e.gris}>
          {rendiciones.length} {rendiciones.length === 1 ? "propietario" : "propietarios"} · de {administracion}
        </Text>

        <View style={e.seccion}>
          <Text style={e.rotulo}>RESUMEN</Text>
          <View style={e.fila}>
            <Text style={e.nombre}>Propietario</Text>
            <Text style={e.columna}>Cobrado</Text>
            <Text style={e.columna}>Gastos</Text>
            <Text style={e.columna}>Comisión</Text>
            <Text style={e.columna}>Neto</Text>
            <Text style={e.estado}>Estado</Text>
          </View>
          {rendiciones.map((r, i) => {
            const n = numeros[i];
            return (
              <View key={r.propietario.id} style={e.fila}>
                <Text style={e.nombre}>{r.propietario.nombre}</Text>
                <Text style={e.columna}>{pesos(n.totalCobrado + n.cobradoMesesAnteriores)}</Text>
                <Text style={e.columna}>{pesos(-n.totalGastos)}</Text>
                <Text style={e.columna}>{pesos(-n.comision)}</Text>
                <Text style={e.columna}>{pesos(n.netoAlDuenio)}</Text>
                <Text style={e.estado}>
                  {r.pagada ? `pagada ${fechaLegible(r.pagada.pagadaEl)}` : "sin pagar"}
                </Text>
              </View>
            );
          })}
          <View style={[e.fila, e.negrita]}>
            <Text style={e.nombre}>Total</Text>
            <Text style={e.columna}>{pesos(total("totalCobrado") + total("cobradoMesesAnteriores"))}</Text>
            <Text style={e.columna}>{pesos(-total("totalGastos"))}</Text>
            <Text style={e.columna}>{pesos(-total("comision"))}</Text>
            <Text style={e.columna}>{pesos(total("netoAlDuenio"))}</Text>
            <Text style={e.estado} />
          </View>
        </View>
      </Page>
      {rendiciones.map((r) => (
        <PaginaRendicion key={r.propietario.id} {...r} administracion={administracion} periodo={periodo} />
      ))}
    </Document>
  );
}

function PaginaRendicion({ administracion, propietario, periodo, rendicion, pagada, sobre }: DatosRendicion) {
  const n = pagada ?? rendicion;
  return (
    <Page size="A4" style={e.pagina}>
      <Text style={e.titulo}>Rendición de {nombrePeriodo(periodo)}</Text>
      <Text style={e.gris}>
        A {propietario.nombre} · de {administracion}
      </Text>

      <View style={e.seccion}>
        <Text style={e.rotulo}>POR PROPIEDAD</Text>
        <View style={e.fila}>
          <Text style={e.primera}>Propiedad</Text>
          <Text style={e.celda}>Liquidado</Text>
          <Text style={e.celda}>Cobrado</Text>
          <Text style={e.celda}>Saldo</Text>
        </View>
        {rendicion.detalle.map((d) => (
          <View key={d.codigoLocal} style={e.fila}>
            <Text style={e.primera}>{d.codigoLocal}</Text>
            <Text style={e.celda}>{pesos(d.total)}</Text>
            <Text style={e.celda}>{pesos(d.cobrado)}</Text>
            <Text style={e.celda}>{d.saldo > 0 ? pesos(d.saldo) : "—"}</Text>
          </View>
        ))}
      </View>

      <View style={e.seccion}>
        <Text style={e.rotulo}>CUENTA DEL MES</Text>
        <Linea texto="Cobrado en el período" monto={n.totalCobrado} />
        {n.cobradoMesesAnteriores > 0 && (
          <Linea texto="Cobrado de meses ya rendidos" monto={n.cobradoMesesAnteriores} />
        )}
        {n.totalGastos > 0 && <Linea texto="Gastos comunes" monto={-n.totalGastos} />}
        {(n.arreglos ?? 0) > 0 && <Linea texto="Arreglos pagados por la administración" monto={-(n.arreglos ?? 0)} />}
        {(n.retenidoDeposito ?? 0) > 0 && <Linea texto="Retenido del depósito por daños" monto={n.retenidoDeposito ?? 0} />}
        <Linea
          texto={`Comisión · ${porcentaje(propietario.comisionPorcentaje)} sobre ${sobre}`}
          monto={-n.comision}
        />
        <View style={e.total}>
          <Text>Neto a girar</Text>
          <Text>{pesos(n.netoAlDuenio)}</Text>
        </View>
      </View>

      {rendicion.deudores.length > 0 && (
        <View style={e.seccion}>
          <Text style={e.rotulo}>QUIÉN DEBE</Text>
          {rendicion.deudores.map((d) => (
            <Linea key={d.codigoLocal} texto={d.codigoLocal} monto={d.saldo} />
          ))}
        </View>
      )}

      {pagada && (
        <Text style={e.sello}>
          Pagada el {fechaLegible(pagada.pagadaEl)} por {medioDePago(pagada.medio).toLowerCase()}
        </Text>
      )}
    </Page>
  );
}
