# 🟢 Resumen simple para el segundo parcial — Redes

> **Para qué es este archivo:** si te cuesta **enlazar los temas** o los conceptos base no te terminan de cerrar, **empezá por acá**. Todo está contado como **una sola historia**: armar la red de una empresa de punta a punta, que es justamente lo que pide el segundo parcial (un **mini dimensionamiento**).
>
> Cada tema arranca con **qué parte del diseño resuelve**, sigue con **la idea en criollo** y una **analogía**, y termina con un recuadro **"Si te lo preguntan"** con lo mínimo que tenés que poder decir en el examen.
>
> Cuando las ideas te cierren, volvé al [Resumen para el segundo parcial](Resumen%20para%20el%20segundo%20parcial.md): cada sección de acá tiene el link a la suya. 📅 **Parcial: miércoles 9/12.**

---

## 🧵 La historia en un minuto

Imaginá que **te contratan para armar la red de una empresa** con una casa central (donde están los servidores) y varias sucursales. Cada tema de la materia es **una pregunta que tenés que responder** en ese trabajo:

```mermaid
flowchart TD
    A["1 · ¿Cuánto tráfico hay?<br/>→ Dimensionar el ancho de banda"] --> B["2 · ¿Cómo conecto a la gente adentro de cada edificio?<br/>→ LAN: cables, switches, VLAN y WiFi"]
    B --> C["3 · ¿Cómo encuentra cada paquete su destino?<br/>→ Direcciones IP, subredes y ruteo (OSPF, BGP)"]
    C --> D["4 · ¿Cómo uno las sedes que están lejos?<br/>→ WAN: MPLS, VPN por Internet o SD-WAN"]
    D --> E["5 · ¿Qué pasa si algo se corta? ¿Y la voz?<br/>→ Respaldo, disponibilidad y QoS"]
    E --> F["6 · ¿Cómo manejo todo esto fácil y barato?<br/>→ La red como software: NFV, SDN, MANO"]
    F -.-> G["Fuera de la oficina: los celulares<br/>→ RAN (4G, 5G)"]
    F -.-> H["Fuera de la oficina: sensores y fábricas<br/>→ IoT y redes industriales"]
```

> 💡 **La clave para enlazar todo:** cuando leas un tema, preguntate **"¿qué parte de la red de la empresa resuelve esto?"**. MPLS une sedes. WiFi conecta a la gente sin cable. OSPF elige caminos. NFV convierte aparatos en programas. RAN es la red de los celulares. IoT es la red de los sensores.

---

## 🧰 Antes de arrancar: los conceptos base que se usan en todo

Son temas de la primera parte. Si alguno no te cierra, **todo lo demás se vuelve confuso**, así que leelos despacio. Están más desarrollados en el [Resumen simple del primer parcial](Resumen%20simple.md).

### 1. Las capas: mandar una carta

Mandar un dato es tan complejo que se reparte el trabajo en **capas**. Cada una hace **una sola cosa**:

| Capa | Qué hace | En la carta | Ejemplo |
| --- | --- | --- | --- |
| **1 · Física** | Mueve **bits** | El camión y la ruta | Cobre, fibra, aire |
| **2 · Enlace** | Entrega **dentro de la red local** | El cartero del barrio | Ethernet, switch, dirección **MAC** |
| **3 · Red** | Elige el **camino entre redes** | La dirección postal y el centro de distribución | **IP**, router |
| **4 · Transporte** | Entrega **completo** o **rápido** | Carta certificada o volante | **TCP**, **UDP** |
| **7 · Aplicación** | El servicio que usás | La carta en sí | Web, mail, voz |

- **Encapsulamiento:** cada capa le pone **su sobre** al dato, uno adentro del otro. Del otro lado se abren al revés.
- **Por qué importa en el segundo parcial:** muchas preguntas son **"¿en qué capa está esto?"**: MPLS es la **2,5**, la modulación de la RAN está en la **1**, una VLAN es de **capa 2**, OSPF y BGP son de **capa 3**.

### 2. Switch y router

- **Switch:** conecta equipos **de la misma red** (el mismo edificio, el mismo piso). Mira la dirección **MAC**. Capa 2.
- **Router:** une **redes distintas** (tu oficina con Internet, una sede con otra). Mira la dirección **IP**. Capa 3.
- **VLAN:** partir **un switch físico en varios switches lógicos**. Como un edificio donde cada departamento tiene **su propia llave**: la voz, las cámaras y los invitados comparten cables, pero **no se mezclan**.

### 3. Ancho de banda, latencia y *jitter*

- **Ancho de banda:** **cuántos datos por segundo** entran en el enlace. Es el **ancho de la autopista** (cuántos carriles).
  - Se mide en **bits** por segundo (Mbps). Los archivos, en **bytes**. **1 byte = 8 bits**: si te dan KB, multiplicá por 8.
- **Latencia:** **cuánto tarda** un paquete en llegar. Es **el largo del viaje**, no el ancho de la ruta.
- **Jitter:** **cuánto varía** esa demora de un paquete a otro. Es lo que hace que una llamada se escuche "robótica".
- **Por qué importa:** **la voz necesita poco ancho de banda** (87 kbps), pero **muy poca latencia y jitter**. Por eso no se la cuida con "más Mbps" sino **dándole prioridad** (QoS).

### 4. Direcciones IP y máscaras

- La **IP** es como una **dirección postal**: una parte dice **la calle** (la red) y otra **el número** (el equipo).
- La **máscara** (/24, /26, /30…) dice **dónde corta** entre la calle y el número. Cuanto **más grande** el número de la máscara, **más chica** la red.
- **Cuántos equipos entran:** /24 → **254**, /26 → **62**, /30 → **2**. Siempre se restan **2**: la dirección de la red y la de *broadcast* (la que le habla a todos).
- **IP privada** (10.x.x.x, 192.168.x.x): solo vale adentro de la empresa. Para salir a Internet se traduce con **NAT**.

### 5. Ruteo: OSPF y BGP

- Cada router tiene una **tabla de ruteo**: "para ir a tal red, mandalo por tal lado". Es el **cartel de la ruta**.
- **OSPF:** se usa **adentro** de una empresa. Cada router conoce **el mapa entero** y elige el camino **más barato** (cada enlace tiene un **costo**). Es el **GPS de tu ciudad**.
- **BGP:** se usa **entre** organizaciones (entre proveedores de Internet, que son **sistemas autónomos**, AS). Decide por **acuerdos y políticas**, no por distancia. Son los **acuerdos entre países** para cruzar fronteras.

### 6. TCP y UDP

- **TCP:** **carta certificada**. Si algo se pierde, se vuelve a mandar. Para la web, el mail, los archivos.
- **UDP:** **hablar por walkie-talkie**. Se manda y listo, sin esperar confirmación. Para la **voz** y el video en vivo: un pedazo de voz que llega tarde **ya no sirve**, así que no tiene sentido retransmitirlo.

### 7. Los medios físicos

| Medio | Hasta dónde | Dónde se usa |
| --- | --- | --- |
| **Cobre Cat 6A** | **100 m** (90 m fijos + cordones) | Del rack del piso a cada **puesto, teléfono, AP o cámara** |
| **Fibra multimodo** (OM4, OM5) | **Cientos de metros** | **Adentro** del edificio o del data center: entre pisos |
| **Fibra monomodo** (OS2) | **Kilómetros** | **Entre edificios** o ciudades |
| **Aire** | Depende | WiFi, celulares |

- **PoE:** el **mismo cable de datos lleva electricidad**. Así se alimentan los teléfonos, los APs y las cámaras sin enchufe.

### 8. Disponibilidad y redundancia

- **Disponibilidad:** el **porcentaje del tiempo** que algo funciona. **99,9 %** suena perfecto, pero son **casi 9 horas caído por año**.
- **Redundancia:** tener **un segundo camino** por si se corta el primero. Para que sirva, tiene que ser **de otro proveedor y por otro recorrido** (si los dos cables pasan por la misma zanja, una retroexcavadora corta los dos).
- **Dos caminos en paralelo:** para quedarte sin servicio **tienen que fallar los dos a la vez**, y eso es muchísimo menos probable. Por eso la disponibilidad **sube mucho**.
- **Tier (data centers):** qué tan preparado está para no parar. **Tier III** = se puede hacer **mantenimiento sin cortar**; **Tier IV** = además **aguanta fallas**.

---

## 1. Dimensionar: ¿cuánto tráfico hay? 🔴

> 📖 Versión completa, con el método en 8 pasos y un ejemplo de 3 sucursales: [sección 1 del resumen](Resumen%20para%20el%20segundo%20parcial.md#1-el-ejercicio-de-dimensionamiento-).

**Qué es:** te dan una empresa (sedes, empleados, servicios) y tenés que **decir qué enlace contratar** en cada sede y **con qué tecnología**. **No hay una única respuesta correcta:** se corrige **el razonamiento** y que **escribas los supuestos**.

**La idea, con un súper:** para saber cuántas cajas abrir **no sumás a todos los clientes del día**, porque no llegan todos juntos. Pensás **cuántos hay a la vez** en el peor momento, le agregás **un poco de margen** por si viene más gente, y abrís **una caja más de las justas**. Con el ancho de banda es igual:

1. **Por cada servicio:** cuántas personas o equipos lo usan **a la vez** (la **simultaneidad**) × **cuánto consume cada uno**.
2. **Sumar** todos los servicios.
3. **Agregar margen** (20 a 30 %) para picos y crecimiento.
4. **No usar el enlace al 100 %:** una autopista llena se traba. Se busca que quede **al 80 % como mucho**.
5. **Redondear para arriba** al enlace que se vende (10, 20, 50, 100 Mbps…).

**Ejemplo contado: una sucursal de 40 empleados.**

| Servicio | Supuesto | Cuenta | Resultado |
| --- | --- | --- | --- |
| Datos (ERP, mail, navegación) | 60 % conectados a la vez, 0,5 Mbps cada uno | 24 × 0,5 | **12 Mbps** |
| Teléfono IP | 1 de cada 4 hablando, 87 kbps por llamada | 10 × 0,087 | **0,9 Mbps** |
| Videoconferencias | 2 a la vez, 2 Mbps cada una | 2 × 2 | **4 Mbps** |
| Cámaras vistas desde la central | 4 cámaras de 2 Mbps | 4 × 2 | **8 Mbps** |
| **Total** | | | **≈ 25 Mbps** |
| **+25 % de margen** | | | **≈ 31 Mbps** |
| **Enlace** | Con 30 quedaría al 104 %; con 50, al 62 % | | **50 Mbps simétrico** |

> 💡 **¿Por qué una llamada consume 87 kbps si la voz digital es de 64?** Por **las capas**: cada pedacito de voz viaja con **sus sobres** (RTP, UDP, IP y Ethernet). Los sobres también ocupan lugar. Acá se ve cómo se enlaza con la primera parte.

**El número solo no alcanza.** Para sumar puntos, además del ancho de banda escribí:
- **los supuestos** (cuánta gente a la vez, cuánto consume cada uno);
- **la tecnología** de la WAN (sección 4) y **el respaldo** (sección 5);
- **la prioridad para la voz** (QoS);
- que **la central carga con el tráfico de todas las sucursales** si ahí están los servidores o la salida a Internet.

> 🎯 **Si te lo preguntan:** "Dimensionar es calcular el enlace de cada sede: **consumo por usuario × usuarios simultáneos**, por servicio; sumar, agregar **margen**, no superar el **80 %** de uso y **redondear al enlace comercial**. Además se elige la tecnología, el respaldo y la QoS, y se escriben los **supuestos**."

> 🏫 **Así lo hace la cátedra (PPT 17), y conviene copiarle el formato:**
> - Separa el tráfico en **4 grupos**, cada uno con su prioridad:
>   - **corporativo IT** (ERP, CRM): **alta**;
>   - **industrial OT** (SCADA): **crítica**;
>   - **tiempo real** (voz y video): **alta**;
>   - **Internet**: *best effort*, y sale **directo a Internet en cada sede**.
> - Por grupo: usuarios a la vez × consumo. Usa **0,4 Mbps** por usuario en IT, **1,5 Mbps** en Internet y **≈ 1 Mbps** en tiempo real.
> - Suma, agrega **30 %** y separa **lo que va por la WAN** de **lo que sale a Internet**.
> - La central lleva la WAN más grande, porque ahí llegan todas las sucursales.
>
> Está completo, con sus tablas, en la [sección 1 del resumen](Resumen%20para%20el%20segundo%20parcial.md#-cómo-lo-resuelve-la-cátedra-ppt-17-).

---

## 2. Adentro del edificio: LAN y WiFi 🔴

> 📖 Versión completa: [WiFi, sección 3 del resumen](Resumen%20para%20el%20segundo%20parcial.md#3-wifi-) y el [paso 4 del ejemplo resuelto](Resumen%20para%20el%20segundo%20parcial.md#ejemplo-resuelto-empresa-con-casa-central-y-3-sucursales-).

### El cableado (LAN)

Pensá el edificio como **un árbol**:
- **El tronco:** un **rack principal** (en la central, el del data center).
- **Las ramas:** **fibra** que sube a **un rack en cada piso**, con **dos tendidos** por caminos distintos por si se corta uno.
- **Las hojas:** desde el rack del piso, un **cable Cat 6A** hasta cada **puesto, teléfono, AP o cámara** (90 m como máximo).
- En cada rack, **switches PoE**, que además de conectar **alimentan** a los teléfonos, APs y cámaras.
- **Una VLAN por servicio:** datos, voz, cámaras, WiFi, invitados. Comparten los cables pero no se ven entre ellas.

### WiFi

**Qué es:** una red local **sin cables**. El **AP** (*access point*) es la antena que conecta a los dispositivos con el cable de la red.

**Las bandas:** cuanto **más alta la frecuencia**, **más capacidad** pero **menos alcance** (atraviesa peor las paredes).
- **2,4 GHz:** llega lejos, pero está **saturada** (pocos canales, todos los vecinos y hasta el microondas).
- **5 GHz:** más canales y velocidad, menos alcance.
- **6 GHz:** **espectro limpio**, solo para WiFi 6E y 7.

**Dos medidas de la señal:**
- **RSSI:** **qué tan fuerte** llega la señal. Es el **volumen** de quien te habla.
- **SNR:** **cuánto se destaca** la señal **sobre el ruido**. En un bar lleno, aunque te hablen fuerte, si hay mucho ruido no entendés. **Hay que mirar las dos.**

**Las generaciones, en una línea cada una** 🔴:

| WiFi | Lo que hay que recordar |
| --- | --- |
| **4** (802.11n) | La **primera con doble banda** (2,4 y 5) y **MIMO** (varias antenas) |
| **5** (802.11ac) | **Velocidad**, solo en 5 GHz |
| **6** (802.11ax) | **Eficiencia con muchos dispositivos** (OFDMA). No es "solo más rápido" |
| **7** (802.11be) | **Varias bandas a la vez** (MLO) y canales enormes |

**OFDMA vs. MU-MIMO**, con un delivery:
- **OFDMA (WiFi 6):** **una misma moto lleva pedidos chicos de varios clientes** en un solo viaje. Ideal para **muchos dispositivos livianos** (celulares chateando, sensores).
- **MU-MIMO:** **varias motos salen a la vez**, cada una para un cliente distinto. Ideal para **pocos clientes pesados** (video 4K).

**El diseño:** **primero capacidad, después cobertura**. Los APs se ponen según **cuánta gente hay**, no según los metros. Es como poner **mozos según la cantidad de mesas** y no según el tamaño del salón. Referencia: **1 AP cada 25 personas** (hasta 125).
- **2 cables Cat 6A por AP** (más capacidad y respaldo), alimentación **PoE+**.
- **Seguridad:** **WPA3** con usuario por empleado (802.1X) y una **VLAN aparte para invitados**.

> 🎯 **Si te lo preguntan:** "WiFi 4 trajo doble banda y MIMO; WiFi 5, velocidad; WiFi 6, **eficiencia con muchos dispositivos gracias a OFDMA**; WiFi 7, varias bandas a la vez (MLO). Una red WiFi se diseña **primero por capacidad** (cuántos usuarios simultáneos) y después por cobertura."

---

## 3. Direcciones y caminos: plan IP y ruteo

> 📖 Versión completa: el [paso 6 del ejemplo resuelto](Resumen%20para%20el%20segundo%20parcial.md#ejemplo-resuelto-empresa-con-casa-central-y-3-sucursales-) y los [criterios que suman puntos](Resumen%20para%20el%20segundo%20parcial.md#criterios-y-cuentas-que-suman-puntos-).

**El plan de direcciones:** que **la IP te diga dónde está y qué es** el equipo. Una forma ordenada: **10.‹sede›.‹VLAN›.x**.
- Central = 1, Rosario = 2, Córdoba = 3. VLAN 10 = datos, 20 = voz, 30 = cámaras.
- **10.3.20.15** → un teléfono (VLAN 20) de Córdoba (sede 3). Lo leés de un vistazo.
- Cada VLAN con una **/24** (254 equipos): sobra lugar para crecer. Si pasa de 254, una **/23**. Entre dos routers, una **/30** (solo hacen falta 2).

**El ruteo:**
- **Adentro de la empresa, OSPF.** Y un truco que suma puntos: **los costos sirven para armar respaldos**. Si el enlace principal tiene costo **10** y el de respaldo **100**, OSPF **siempre usa el principal**, y solo si se corta pasa al otro. Cuando vuelve, regresa solo.
- **BGP propio** solo hace falta si la empresa tiene **sus propias IP públicas** y **dos proveedores de Internet**. En el ejercicio típico, **no**.

---

## 4. Unir las sedes: la WAN 🔴

> 📖 Versión completa: [sección 2 del resumen](Resumen%20para%20el%20segundo%20parcial.md#2-mpls-y-vpns-) y, de SD-WAN, la [sección 5](Resumen%20para%20el%20segundo%20parcial.md#5-nfv-mano-y-sd-wan-).

**El problema:** las sucursales están a cientos de kilómetros. No podés tirar tu propio cable: hay que **usar la red de un proveedor**. Hay tres formas, y lo normal es **combinarlas**.

### Opción A · MPLS: la autopista privada del proveedor

**La idea, con un aeropuerto:**
- Cuando despachás la valija, **le pegan una etiqueta** con un código corto. Desde ahí, nadie **abre la valija** para ver a dónde va: **solo miran la etiqueta**, que es mucho más rápido.
- En cada escala, **cambian la etiqueta** por la del próximo tramo.
- Al llegar, **se la sacan** y te devuelven la valija como estaba.

MPLS hace exactamente eso con los paquetes:

| En el aeropuerto | En MPLS |
| --- | --- |
| Tu casa | **CE**: el router **de la empresa**. No sabe nada de MPLS |
| El mostrador donde despachás | **PE**: el borde del proveedor. **Pone la etiqueta** (*push*) |
| Las cintas y las escalas | **P**: el núcleo del proveedor. **Cambia la etiqueta** (*swap*) |
| El último tramo | El penúltimo router **la saca** (*pop*) y el paquete sale como era |
| "Todas las valijas a Córdoba, prioridad alta" | **FEC**: un grupo de paquetes que **se tratan igual**. Se decide **una sola vez**, al entrar |

- **Capa 2,5:** la etiqueta se pone **entre** la cabecera de capa 2 y la de capa 3 (entre el sobre de Ethernet y el de IP).
- **La etiqueta lleva la prioridad** (3 bits llamados **EXP**): así la voz va primero en toda la red del proveedor.
- **VRF:** el proveedor tiene muchos clientes en los mismos routers. Cada cliente tiene **su propia tabla de ruteo**, como **casilleros separados**: dos empresas pueden usar las **mismas IP** sin mezclarse.
- **Dos sabores:**
  - **L2VPN:** el proveedor te presta **"un cable largo"** entre tus sedes y **ruteás vos** (con tu OSPF).
  - **L3VPN:** el proveedor **rutea por vos** entre todas tus sedes.
- **MPLS NO cifra.** Aísla a los clientes, pero los datos van **sin encriptar**.

### Opción B · VPN IPsec por Internet: el camión blindado por la ruta pública

- Se usa **Internet común** (barato), pero los datos van por un **túnel cifrado**: nadie puede leerlos.
- **El problema:** Internet **no garantiza nada** (ni velocidad, ni demora, ni prioridad). Es *best effort*: "hago lo que puedo".
- **Uso típico:** **respaldo** del MPLS, o sedes chicas.

### Opción C · SD-WAN: el cerebro que maneja los enlaces

- La sede tiene **varios enlaces** (MPLS, Internet, 4G) y un **controlador central** decide **por cuál mandar cada cosa**: la voz por MPLS, la navegación por Internet.
- Si un enlace **se cae o anda mal**, pasa el tráfico al otro **solo**, sin que nadie toque nada.
- Es **la red manejada por software** (sección 6).
- Dos palabras que usa la cátedra (PPT 18): el **underlay** son los caminos físicos (MPLS, Internet, 5G); el **overlay** es la red lógica de túneles y políticas armada encima.
- El camino se elige **por aplicación** y según cómo anda cada enlace (latencia, *jitter*, pérdida): la voz por el de menos *jitter*, el backup por Internet. Detalle en la [sección de SD-WAN del resumen](Resumen%20para%20el%20segundo%20parcial.md#sd-wan-ppt-18-).

| | **MPLS** | **VPN IPsec** | **SD-WAN** |
| --- | --- | --- | --- |
| Por dónde va | Red **privada** del proveedor | **Internet** | Cualquier enlace |
| Cifrado | **No** | **Sí** | **Sí** |
| Garantías (QoS, SLA) | **Sí** | **No** | Por políticas |
| Costo | **Alto** | **Bajo** | **Bajo** |
| Para qué | Lo **crítico**: voz, sistemas | **Respaldo** | **Manejar** varios enlaces |

> 🎯 **Si te lo preguntan:** "MPLS pone una **etiqueta** al paquete al entrar a la red del proveedor y los routers reenvían **mirando solo la etiqueta**. Es capa 2,5. Da **QoS y SLA** pero **no cifra**. La **VPN IPsec** va **cifrada por Internet**, es barata pero **sin garantías**. Lo habitual es **MPLS de principal e IPsec de respaldo, manejados con SD-WAN**."

---

## 5. Que no se caiga y que la voz vaya primero

> 📖 Versión completa: los [criterios y cuentas que suman puntos](Resumen%20para%20el%20segundo%20parcial.md#criterios-y-cuentas-que-suman-puntos-).

**Respaldo (redundancia):**
- Cada sucursal tiene **MPLS de principal** y **VPN IPsec por Internet de respaldo**, de **otro proveedor** y por **otro camino**. Para lo más crítico, hasta un tercero por **4G/5G**.
- **OSPF con costos** elige el principal y pasa al respaldo **solo si se corta** (sección 3).
- **Por qué sube tanto la disponibilidad:** si el MPLS anda el 99,9 % del tiempo e Internet el 99,5 %, para quedarte sin nada **tienen que fallar los dos a la vez**. Juntos dan **99,9995 %**: unos **3 minutos** de corte por año.
- **Lo que el respaldo no cubre:** un corte de luz en la central, o los dos cables en la misma zanja. Por eso también **UPS**, **generador** y **caminos distintos**.

**Prioridad (QoS):**
- Es el **carril exclusivo para ambulancias**: cuando la ruta se llena, **la voz pasa primero**, después el video, después los sistemas de la empresa y al final la navegación.
- **Cómo viaja la prioridad:** el switch le pone al paquete un **sello de prioridad** en la LAN (**DSCP**). Al entrar al MPLS, ese sello **se traduce** a los bits **EXP** de la etiqueta. Es **la misma prioridad, en el idioma de cada red**.

---

## 6. La red como software: NFV, SDN y MANO 🔴

> 📖 Versión completa: [sección 5 del resumen](Resumen%20para%20el%20segundo%20parcial.md#5-nfv-mano-y-sd-wan-).

**El problema:** antes, cada función de la red era **un aparato distinto y cerrado** (un router, un firewall, un balanceador), de una marca, caro y lento de instalar. Con una red grande, eso es **inmanejable**.

**NFV:** convertir esos aparatos en **programas** que corren en **servidores comunes**.
- Es lo mismo que pasó con el **celular**: antes tenías cámara, GPS, linterna y reproductor de música; hoy son **apps** en un mismo aparato.
- Cada función hecha programa es una **VNF** (router virtual, firewall virtual). Si corre en un **contenedor** (más liviano) en vez de una máquina virtual, se llama **CNF**.

**SDN:** separar **quién decide** de **quién hace**.
- Antes, cada router decidía solo los caminos. Con SDN, **un controlador central** decide y los equipos **solo ejecutan**.
- **Los tres planos de una red**, con un remís:
  - **Gestión:** la **agencia** que configura y supervisa (las personas y sus herramientas).
  - **Control:** el **GPS** que decide por dónde ir (OSPF, BGP o un controlador SDN).
  - **Datos:** el **auto** que efectivamente lleva al pasajero (mover los paquetes).

**NFV y SDN, juntos, dan SD-WAN:** el router, el firewall y la VPN de cada sucursal son **software** (NFV) y un **controlador central** decide por dónde va cada cosa (SDN).

**MANO: quién administra todos esos programas.** Pensalo como **la tienda de apps más el sistema operativo** del celular:

| Pieza | Qué hace | En el celular |
| --- | --- | --- |
| **NFVO** (orquestador) | Arma y maneja **servicios completos** (varias VNF juntas) | El que decide qué apps necesitás y cómo se combinan |
| **VNFM** | Maneja **cada VNF**: la crea, la agranda, la vigila | La tienda que instala y actualiza **cada app** |
| **VIM** | Maneja **el hardware virtual**: procesador, memoria, red (OpenStack, Kubernetes) | El sistema operativo que reparte la memoria y la batería |

**Dos palabras que se toman:**
- **Orquestación:** **automatizar** crear, agrandar, conectar y recuperar las funciones, sin que una persona lo haga a mano.
- **IaaS:** **alquilar** procesamiento, almacenamiento y red **como servicio** en vez de comprar el hardware (pasás de **comprar** a **pagar por uso**).

**Edge, fog y cloud** (dónde se procesan los datos):
- **Edge:** **en el lugar** (al lado del sensor): reacciona **al instante**. Como el **reflejo** de sacar la mano del fuego.
- **Fog:** una capa **intermedia** que **junta y filtra** los datos de muchos dispositivos y sigue andando si se corta Internet.
- **Cloud:** los **grandes data centers**: análisis pesado, IA, almacenar todo.

> 🎯 **Si te lo preguntan:** "NFV lleva funciones de red que eran hardware propietario a **software (VNF) sobre servidores comunes**: baja costos y permite escalar y automatizar. **MANO** las administra: **NFVO** (servicios), **VNFM** (cada VNF) y **VIM** (infraestructura). **SD-WAN** es una aplicación de NFV (funciones en software) y de SDN (control centralizado)."

---

## 7. Fuera de la oficina: la red de los celulares (RAN) 🔴

> 📖 Versión completa: [sección 4 del resumen](Resumen%20para%20el%20segundo%20parcial.md#4-ran-).

**Qué es:** la **RAN** es la parte de la red del operador que **une tu celular con su núcleo por radio**. Es la "última milla" de los celulares.

**El recorrido:**

```mermaid
flowchart LR
    UE["📱 Celular"] -- "aire" --> ANT["Antena"]
    ANT --- RRU["RRU<br/>traduce ondas ↔ bits"]
    RRU -- "fronthaul<br/>(fibra)" --> BBU["BBU<br/>el cerebro"]
    BBU -- "backhaul" --> CORE["Núcleo<br/>del operador"]
```

- **RRU:** la **radio**, al lado de la antena. **Traduce** las ondas en bits y al revés.
- **BBU:** el **cerebro**. Codifica, modula y **reparte** el canal entre los celulares.
- **Fronthaul** = entre la radio y el cerebro. **Backhaul** = entre el cerebro y el núcleo.
- **Además de transmitir**, la RAN maneja el **handover** (pasar de una antena a otra **sin cortar** la llamada), la interferencia y las prioridades.

**Las generaciones:** 1G voz analógica · 2G voz digital y **SMS** · 3G **datos** (el smartphone) · 4G **todo IP** · 5G **muy rápido, muy baja demora, millones de dispositivos** y *slicing*.

**La RAN en las capas** 🔴 (pregunta de final):

| Capa | Qué hace | Protocolo |
| --- | --- | --- |
| **3** | **Arma, mantiene y corta la conexión**; maneja el handover | **RRC** |
| **2** | **Comprime y cifra** | **PDCP** |
| **2** | **Parte** los datos en pedazos y **reenvía** los perdidos | **RLC** |
| **2** | **Reparte los turnos** del canal entre los celulares | **MAC** |
| **1** | Convierte bits en ondas (**modulación**: QPSK, QAM) | Interfaz de aire |

**Modulación (PSK, QPSK, QAM):** cómo se **escriben los bits en una onda**.
- **PSK** cambia la **fase** de la onda (en qué momento "arranca"). **QPSK** usa **4 fases**, así que cada cambio lleva **2 bits**. Es **robusta**: aguanta bien el ruido.
- **QAM** cambia fase **y** altura: mete **más bits por cambio**, pero necesita **buena señal**. La red elige sola según qué tan bien llega.

**Las arquitecturas:**
- **D-RAN:** cada antena con **su cerebro** al pie de la torre.
- **C-RAN:** **los cerebros juntos** en un mismo lugar (un "hotel de BBU").
- **v-RAN:** el cerebro se vuelve **software** en servidores comunes: **es NFV aplicado a la RAN**. Se parte en **DU** (lo urgente, cerca de la antena) y **CU** (lo demás, centralizado).
- **Open RAN:** **interfaces abiertas** para **mezclar fabricantes**.
- **Slicing (5G):** **varias redes virtuales** sobre la misma infraestructura, cada una con sus garantías: una para sensores, otra para video, otra para servicios críticos. Como **carriles exclusivos** en la misma autopista.

> 🎯 **"RAN y v-RAN en el modelo PSK" (final 01/07/26):** "La RAN une el celular con el núcleo por radio (RRU, BBU, antenas). La **modulación PSK** es de **capa física** y la hace la **BBU**. En **v-RAN**, ese procesamiento pasa a ser **software** en servidores comunes, partido en **DU y CU**."

---

## 8. Fuera de la oficina: sensores y fábricas (IoT) 🟠

> 📖 Versión completa: [sección 6 del resumen](Resumen%20para%20el%20segundo%20parcial.md#6-iot-y-redes-industriales-).

- **IoT:** conectar **objetos** para **monitorearlos** (un sensor de temperatura, un medidor de agua).
- **IIoT (industrial):** la red **controla máquinas**. Si falla, **se para la producción** o hay un accidente.
- **IT vs. OT:** IT maneja **información** (mails, sistemas); OT maneja **procesos físicos** (máquinas, válvulas). Se separan con firewall.

**No hay una tecnología para todo: se elige según el dato.**

| Necesidad | Tecnología |
| --- | --- |
| Un sensor en el campo que manda **un dato cada 15 minutos** y tiene que durar **años con una pila** | **LPWAN** (LoRaWAN) |
| Una **cámara** | WiFi, Ethernet o 5G |
| **Controlar una máquina** al milisegundo | Ethernet **determinístico** (PROFINET) |

- **LoRa vs. LoRaWAN** 🔴: **LoRa** es **la forma de transmitir por radio** (capa física, como un idioma). **LoRaWAN** es **el sistema completo**: los dispositivos, los gateways y los servidores, con sus reglas (como el **correo** que usa ese idioma).
- **Determinístico:** que los datos lleguen **siempre en el mismo tiempo exacto**, como un **tren con horario**. En una fábrica importa más que la velocidad.
- **Protocolos, en una línea:** **Modbus** simple y viejo, **sin seguridad** · **PROFINET** Ethernet industrial en tiempo real · **MQTT** mensajes livianos por un intermediario (publicar y suscribirse, como un grupo de WhatsApp) · **OPC UA** que distintas marcas **se entiendan**.

---

## 🧠 Todo junto, en una tabla

| Tema | Qué parte del diseño resuelve | La idea en una frase | Analogía |
| --- | --- | --- | --- |
| **Capas** | Ordenar el problema | Cada capa hace una cosa y le pone su sobre al dato | Mandar una carta |
| **Dimensionar** | Qué enlace contratar | Uso simultáneo × consumo, + margen, al 80 % como mucho | Cuántas cajas abrir en el súper |
| **Cableado** | Conectar los puestos | Fibra entre pisos, Cat 6A a cada puesto, PoE | Un árbol |
| **VLAN** | Separar tráficos | Varios switches lógicos en uno físico | Departamentos con su llave |
| **WiFi** | Conectar sin cable | Primero capacidad, después cobertura | Mozos según las mesas |
| **OFDMA** | Muchos dispositivos chicos | Repartir el canal en una misma transmisión | Una moto con varios pedidos |
| **IP y máscara** | Ubicar cada equipo | Una parte es la red y otra el equipo | Calle y número |
| **OSPF** | Caminos adentro | El camino más barato; los costos arman respaldos | GPS de la ciudad |
| **BGP** | Caminos entre organizaciones | Por acuerdos y políticas | Acuerdos entre países |
| **MPLS** | Unir sedes con garantías | Etiqueta al entrar, se reenvía mirando solo la etiqueta | Etiqueta de la valija |
| **VPN IPsec** | Unir sedes barato | Túnel cifrado por Internet | Camión blindado por la ruta pública |
| **SD-WAN** | Manejar varios enlaces | Un controlador elige por dónde va cada cosa | Un cerebro central |
| **Redundancia** | Que no se caiga | Otro camino, de otro proveedor | Dos rutas para llegar |
| **QoS** | Que la voz ande bien | Prioridad en cada red (DSCP → EXP) | Carril de ambulancias |
| **NFV** | Aparatos caros y rígidos | Funciones de red como software | Apps en el celular |
| **SDN** | Manejar la red desde un lugar | Separar quién decide de quién mueve | El GPS y el auto |
| **MANO** | Administrar los programas | NFVO, VNFM y VIM | Tienda de apps + sistema operativo |
| **RAN** | La red de los celulares | Antena, radio, cerebro (BBU) y núcleo | La última milla por aire |
| **v-RAN** | RAN más flexible | La BBU como software | NFV en la antena |
| **IoT** | Sensores y máquinas | Elegir la red según el dato | Una pila que dura años |

---

## 📚 Siglas que más confunden

Las completas están en el [Glosario de siglas](Glosario%20de%20siglas.md).

| Sigla | Qué es |
| --- | --- |
| **AP** | La antena de WiFi |
| **AS** | Sistema autónomo: las redes de una misma organización (para BGP) |
| **BBU** | El "cerebro" de una antena de celular |
| **CE / PE / P** | Router del cliente / borde del proveedor / núcleo del proveedor (MPLS) |
| **DSCP** | El sello de prioridad del paquete en la LAN |
| **EXP** | Los 3 bits de prioridad en la etiqueta MPLS |
| **FEC** | Grupo de paquetes que MPLS trata igual (mismo destino y prioridad) |
| **IPsec** | El cifrado de una VPN por Internet |
| **LAN / WAN** | Red local (un edificio) / red extendida (une sedes lejanas) |
| **MANO** | El sistema que administra las funciones virtuales (NFVO, VNFM, VIM) |
| **MPLS** | Reenvío por etiquetas en la red del proveedor |
| **NFV** | Funciones de red hechas software |
| **OFDMA** | Repartir el canal de WiFi entre muchos a la vez |
| **PoE** | Electricidad por el cable de red |
| **QoS** | Prioridades para el tráfico |
| **RAN** | La red de radio de los celulares |
| **SDN** | Control de la red centralizado en un software |
| **SD-WAN** | WAN manejada por software sobre varios enlaces |
| **SLA** | El contrato de calidad que garantiza el proveedor |
| **UE** | El celular (*user equipment*) |
| **VLAN** | Red lógica separada dentro de un switch |
| **VNF / CNF** | Función de red en una máquina virtual / en un contenedor |
| **VRF** | Una tabla de ruteo separada por cliente en el mismo router |

---

## ✅ Cómo seguir

1. **Probá contar la historia de punta a punta en voz alta:** "Para armar la red de una empresa, primero calculo el tráfico, después…". Si podés ubicar cada tema en esa historia, ya los enlazaste.
2. **Rehacé el ejemplo de la sucursal** de la sección 1 sin mirar, y después el [ejemplo de las 3 sucursales](Resumen%20para%20el%20segundo%20parcial.md#ejemplo-resuelto-empresa-con-casa-central-y-3-sucursales-) del resumen completo.
3. **Dibujá de memoria** el recorrido de un paquete MPLS (CE → PE → P → PE → CE) y el de la RAN (celular → antena → RRU → BBU → núcleo).
4. Después pasá al [resumen completo](Resumen%20para%20el%20segundo%20parcial.md): ahora las siglas van a tener de dónde agarrarse.

---

<sub>⚙️ Versión simplificada del [Resumen para el segundo parcial](Resumen%20para%20el%20segundo%20parcial.md) y de las guías [10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md), [13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md), [14](14%20-%20MPLS%20y%20VPNs.md), [15](15%20-%20Redes%20WiFi.md) y [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md), con lo básico de la primera parte que hace falta para entenderlas. Si algo de acá no alcanza para responder una pregunta, la versión completa está ahí.</sub>
