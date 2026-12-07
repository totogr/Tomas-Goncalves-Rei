# 📗 Resumen para el segundo parcial — Redes

> **Qué cubre:** lo que se vio **después del primer parcial** (que llegó hasta la clase #11, capas 5, 6 y 7):
> - **IoT y redes industriales** (clase #12 BIS, [guía 13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md));
> - **MPLS y VPNs** (clase #13, [guía 14](14%20-%20MPLS%20y%20VPNs.md));
> - **WiFi** (clase #14, [guía 15](15%20-%20Redes%20WiFi.md));
> - **RAN** (clase #15, [guía 16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md));
> - **NFV ampliado** (clase #16, [guía 10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md));
> - 🆕 **Dimensionamiento de una red corporativa** (PPT 17: un **ejemplo resuelto por la cátedra**, en la [sección 1](#-cómo-lo-resuelve-la-cátedra-ppt-17-)) y **SD-WAN** (PPT 18, en la [sección 5](#sd-wan-ppt-18-)).
>
> 📅 **Parcial: miércoles 9/12/2026.** Al día siguiente (jueves 10/12) es el de Ciencia de Datos: el plan de abajo reparte los dos.
>
> 🔴 **El aviso clave:** según los apuntes de clase de esta cursada, la cátedra dijo que **"el segundo parcial es hacer un mini dimensionamiento de una red"**. Por eso este resumen arranca con **cómo diseñar y dimensionar una red de punta a punta**, con un ejemplo completo resuelto. Ese ejercicio usa también temas de la primera parte (fibra, cobre, data center, IP): lo necesario está en la [sección 7](#7-lo-de-la-primera-parte-que-se-usa-en-el-diseño).
>
> **Se complementa con:**
> - 🎓 [**Preguntas de final resueltas**](Preguntas%20de%20final%20resueltas.md): los finales de 1C 2026, que tomaron estos mismos temas;
> - 📝 [**Parciales anteriores resueltos**](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo): el ejercicio de ancho de banda del banco de 100 empleados;
> - 🔤 [**Glosario de siglas**](Glosario%20de%20siglas.md): secciones 9 (MPLS), 12 (NFV), 16 (WiFi) y 17 (RAN).

> 🟢 **¿Te cuesta enlazar los temas?** Leé primero el [Resumen simple para el segundo parcial](Resumen%20simple%20para%20el%20segundo%20parcial.md): todo contado como una sola historia, con los conceptos base y una analogía por tema.

**Leyenda:** 🔴 = se tomó en finales o la cátedra lo marcó · 🟠 = muy probable · ✍️ = ejercicio resuelto.

---

## 🗓️ Qué entra y cómo estudiarlo

| Clase | Tema | Sección | Guía | Qué se tomó |
| --- | --- | --- | --- | --- |
| PPT 17, TP y avisos | **Dimensionamiento de una red** | [1](#1-el-ejercicio-de-dimensionamiento-) | [Parciales anteriores](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo) | 🔴 Salió en **los dos** primeros parciales de esta cursada y es **el** segundo parcial |
| #12 BIS | IoT y redes industriales | [6](#6-iot-y-redes-industriales-) | [13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md) | 🟠 LoRa vs. LoRaWAN, 5G vs. LoRaWAN, IoT vs. IIoT |
| #13 | MPLS y VPNs | [2](#2-mpls-y-vpns-) | [14](14%20-%20MPLS%20y%20VPNs.md) | 🔴 En **los dos** finales de 1C 2026 |
| #14 | WiFi | [3](#3-wifi-) | [15](15%20-%20Redes%20WiFi.md) | 🔴 Final 01/07/26 · diseño por capacidad |
| #15 | RAN | [4](#4-ran-) | [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) | 🔴 Final 01/07/26 · RAN en OSI |
| #16 y PPT 18 | NFV ampliado, MANO, SD-WAN | [5](#5-nfv-mano-y-sd-wan-) | [10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md) | 🔴 En **los dos** finales de 1C 2026 |

### Plan de estudio (del jueves 3/12 al miércoles 9/12)

| Día | 🌐 Redes (**mié 9/12**) | 📊 Ciencia de Datos (**jue 10/12**) |
| --- | --- | --- |
| **jue 3/12** | Sección **1** completa. Rehacé el ✍️ de la [empresa con 3 sucursales](#ejemplo-resuelto-empresa-con-casa-central-y-3-sucursales-) **sin mirar** | Secciones 1 y 2: los cuatro ✍️ de Naive Bayes a mano |
| **vie 4/12** | Los [criterios y cuentas que suman](#criterios-y-cuentas-que-suman-puntos-) y las **notas de tu TP**: rehacé a mano el dimensionamiento de una sucursal. Después, sección **7** | Secciones 3 a 5 (lexicón ✍️, extracción, embeddings) |
| **sáb 5/12** | Secciones **2 y 3** (MPLS y WiFi): el recorrido de un paquete MPLS y WiFi 4/5/6 sin mirar | Secciones 6 y 7 (CNN, DBN, autoencoder, RNN) |
| **dom 6/12** | Secciones **4 a 6** (RAN, NFV, IoT) | Secciones 8 a 10 (GAN, Transformers, LLMs) |
| **lun 7/12** | 🆕 Leé [cómo lo resuelve la cátedra](#-cómo-lo-resuelve-la-cátedra-ppt-17-) y hacé el **ejercicio D**. Después, **simulacro:** uno de los [ejercicios para practicar](#ejercicios-para-practicar) con reloj + 4 preguntas de la [sección 10](#10-preguntas-para-practicar-sin-mirar) | Las preguntas de tu TP2 |
| **mar 8/12** | [SD-WAN](#sd-wan-ppt-18-) (PPT 18), [No confundir](#8-no-confundir), [Ojo con esto](#9-ojo-con-esto-errores-típicos-y-de-las-ppts) y las preguntas de tu TP en voz alta | Un ✍️ de Naive Bayes, para no perder la mano (30 min) |
| **mié 9/12** | 📝 **Parcial de Redes** | A la tarde: simulacro con reloj, No confundir y Ojo con esto |
| **jue 10/12** | — | 📝 **Parcial de Ciencia de Datos** |

> Los dos parciales son **seguidos**: hasta el lunes, unas **dos terceras partes del día para Redes** y el resto para Ciencia de Datos; el miércoles a la tarde, todo Ciencia de Datos. Las preguntas sobre cada TP están en notas aparte, **solo en local** (tienen datos del grupo).

---

## 1. El ejercicio de dimensionamiento 🔴

**Qué es:** te dan una empresa (sedes, empleados, servicios) y tenés que **proponer la red** y **calcular los enlaces**. No hay una única respuesta: se corrige **el método** y que **los supuestos estén escritos**.

### 🎯 Cómo lo resuelve la cátedra (PPT 17) 🔴

> La PPT 17 (*Dimensionamiento de una red corporativa*) es **un ejemplo resuelto completo**: es lo más parecido a lo que te van a pedir. Si el enunciado no da valores, usá **los de esta PPT** y **su formato de tablas**.

**El escenario:** una empresa con **casa central en Buenos Aires (250 personas**, con el data center) y **4 sucursales**: Córdoba (100), Neuquén (80, con **operación industrial: SCADA**), Mendoza (40) y Rosario (40). En total, **510 personas en 5 sedes**. Servicios: VoIP, datos e Internet, videoconferencia, CRM, ERP, facturador, SCADA, monitoreo, archivos, bases de datos, acceso remoto y seguridad.

**Paso 1 · Separar el tráfico en 4 grupos, cada uno con su prioridad:**

| Grupo | Qué incluye | Prioridad | Qué necesita |
| --- | --- | --- | --- |
| **Corporativo (IT)** | CRM, ERP, facturador, archivos, bases de datos, gestión | **Alta** | Confiable y seguro |
| **Industrial (OT)** | SCADA, PLC/RTU, HMI, telemetría, IIoT, alarmas | **Crítica** | **Baja latencia y alta disponibilidad** |
| **Tiempo real** | VoIP, videoconferencia, video corporativo | **Alta** | **Latencia y *jitter*** controlados |
| **Internet / Cloud** | Navegación, SaaS (Microsoft 365), actualizaciones | **Best effort** | **Salida local** en cada sede (*Internet breakout*) |

**Paso 2 · Usuarios concurrentes por grupo.** No todos usan todo a la vez, y una misma persona usa varios servicios. En OT se cuentan **equipos** (PLC, RTU, sensores), no personas.

| Sede | Personas | IT (≈ 50 %) | Tiempo real (≈ 15 %) | OT (equipos) | Internet (≈ 40 %) |
| --- | --- | --- | --- | --- | --- |
| Casa Central | 250 | 125 | 40 | 20–30 | 100 |
| Córdoba | 100 | 50 | 15 | 8–10 | 40 |
| Neuquén | 80 | 40 | 12 | 15–20 | 32 |
| Mendoza / Rosario | 40 c/u | 20 | 6 | 4–5 | 16 |

Los porcentajes no los dice la PPT: salen de dividir sus números, y sirven para usarlos con otra empresa.

**Paso 3 · Tráfico por grupo (Mbps)**, con **los valores de la cátedra**:
- **IT: 0,4 Mbps** por usuario concurrente;
- **Internet / Cloud: 1,5 Mbps** por usuario concurrente;
- **Tiempo real** (VoIP + video): **≈ 1 Mbps** por usuario concurrente (en la central, 30 Mbps para 40);
- **OT:** una estimación por sede, de 3 a 15 Mbps (más en la sede industrial);
- **Gestión y monitoreo:** un valor fijo de 2 a 5 Mbps.

| Sede | IT | Tiempo real | OT | Internet | Gestión | **Total** |
| --- | --- | --- | --- | --- | --- | --- |
| Casa Central | 125 × 0,4 = 50 | 30 | 10 | 100 × 1,5 = 150 | 5 | **245** |
| Córdoba | 50 × 0,4 = 20 | 14 | 5 | 40 × 1,5 = 60 | 3 | **102** |
| Neuquén | 40 × 0,4 = 16 | 12 | **15** | 32 × 1,5 = 48 | 3 | **94** |
| Mendoza / Rosario | 20 × 0,4 = 8 | 6 | 3 | 16 × 1,5 = 24 | 2 | **43** |

**Paso 4 · Enlaces.** Se suma un **30 % de reserva** y se separa **lo que viaja por la WAN** (IT + OT + tiempo real + gestión) de **lo que sale directo a Internet** en cada sede:

| Sede | Total + 30 % | Tráfico por WAN | **Link WAN** | **Link Internet** (salida local) |
| --- | --- | --- | --- | --- |
| Casa Central | 319 | 95 | **500 Mbps** | 1–2 Gbps |
| Córdoba | 133 | 42 | **100 Mbps** | 300–500 Mbps |
| Neuquén | 122 | 46 | **100 Mbps** | 300–500 Mbps |
| Mendoza / Rosario | 56 | 19 | **50–100 Mbps** | 200–300 Mbps |

- **¿Por qué 500 Mbps de WAN en la central, si su tráfico propio es de 95?** Porque ahí está el **data center** y le llega la WAN de **todas** las sucursales: 95 + 42 + 46 + 19 + 19 = **221 Mbps** → + 30 % = 287 → al **80 % de uso**, 359 → el comercial siguiente es **500**. La PPT no muestra esta cuenta: es la forma de justificar su número.

**Paso 5 · El diseño que propone:**
- **Casa central:** el data center (CRM, ERP, facturador, bases de datos, **SCADA central**, DNS y DHCP, storage y backup), **2 firewalls y 2 switches core L3 en alta disponibilidad**, switches de acceso de **48 bocas PoE+** y APs.
- **Cada sucursal:** **router** (WAN) → **firewall** → **switch L3 de distribución** → usuarios, VoIP, WiFi y dispositivos OT.
- **WAN del operador** (MPLS o enlaces IP) y **salida a Internet local** en cada sede.
- **Ruteo IPv4 + OSPF** entre las 5 sedes, con un **área única** al principio.
- **VLAN** por tipo de tráfico y **separación IT / OT**: proteger los sistemas de control sin aislarlos de los servicios que necesitan.
- **QoS** para voz, video y tráfico industrial.
- **Sin SD-WAN de entrada**, pero con la red **preparada** para sumarlo (varios enlaces, segmentación y QoS ya resueltos).

| Hardware | Central (250) | Córdoba (100) | Neuquén (80) | Mendoza / Rosario (40) |
| --- | --- | --- | --- | --- |
| Routers WAN | 2 | 2 | 2 | 1–2 |
| Firewalls | 2 (HA) | 1–2 | 1–2 | 1 |
| Switches core L3 | 2 | 2 | 2 | 1–2 |
| Switches de acceso 48 bocas PoE+ | 8–10 | 3 | 2–3 | 1–2 |
| APs WiFi | 20–30 | 8–12 | 6–10 | 4–6 |
| Switches industriales (OT) | 2–4 | 1–2 | 2–4 | 1 |

> 🔑 **Conclusiones de la cátedra:** dimensionar **por concurrencia, tráfico pico y margen de crecimiento** evita **sobredimensionar**. **TCP/IP con OSPF, VLAN y QoS** alcanza para una red corporativa **simple, robusta y escalable**. La **segmentación IT/OT** es fundamental donde hay industria. La **redundancia** va en los puntos críticos (core, firewalls y enlaces). Y la red de hoy **no tiene que limitar** lo que venga (SD-WAN, nube, IoT, edge).

**Qué copiar de este ejemplo en el parcial:**
1. las **tablas por grupo de tráfico** (concurrentes → Mbps → enlace);
2. la **prioridad** de cada grupo;
3. la **separación entre WAN e Internet**;
4. que la central **suma a las sucursales**;
5. el cierre con el **diseño**: equipos con redundancia, OSPF, VLAN, IT/OT y QoS.

> ⚠️ **Ojo con los enlaces que elige la PPT:** el de **Internet es mucho más grande que la cuenta** (la central calcula 150 Mbps de Internet y propone 1–2 Gbps), y la lámina del diseño da **rangos distintos** para los mismos enlaces (la WAN de Córdoba es de 100 Mbps en una lámina y de 100–200 en la otra). Si elegís un enlace muy por encima del cálculo, **justificalo** (crecimiento, nube, Internet barata); si no, quedate con el comercial siguiente a tu cuenta.

### El método completo en 8 pasos

```mermaid
flowchart TD
    A["1 · Relevar<br/>sedes, personas, servicios,<br/>criticidad, crecimiento"] --> B["2 · Ancho de banda<br/>por sede"]
    B --> C["3 · WAN<br/>tecnología, topología,<br/>respaldo"]
    C --> D["4 · LAN<br/>cableado, switches,<br/>fibra entre pisos"]
    D --> E["5 · WiFi<br/>APs por capacidad"]
    E --> F["6 · IP y ruteo<br/>VLAN, subredes,<br/>OSPF / BGP"]
    F --> G["7 · QoS y<br/>seguridad"]
    G --> H["8 · Data center<br/>y disponibilidad"]
```

| Paso | Qué decidir | Lo que suma puntos |
| --- | --- | --- |
| **1 · Relevar** | Sedes y distancias, personas por sede, **servicios** (datos, ERP, voz, video, cámaras, backups), qué es **crítico**, cuánto crece | Escribir los **supuestos** que faltan en el enunciado |
| **2 · Ancho de banda** | Agrupar por **tipo de tráfico** (IT, OT, tiempo real, Internet), como la PPT 17. **Consumo unitario × cantidad × simultaneidad**, por grupo o servicio. Sumar, **+20 a 30 % de margen**, **redondear para arriba** al enlace comercial | Simultaneidad explícita (no todos usan todo a la vez) · **bits, no bytes** · enlace **simétrico** |
| **3 · WAN** | **MPLS**, **VPN IP** o **SD-WAN** ([sección 2](#mpls-vs-vpn-ip-vs-sd-wan-)). Topología **estrella** (todas a la central) o **malla parcial** | **Respaldo**: segundo enlace de **otro proveedor** por **otro camino** · la PPT 17 arranca **sin SD-WAN** (OSPF, VLAN y QoS) y deja la red preparada para sumarlo |
| **4 · LAN** | **Cat 6A** a los puestos (90 m + cordones = 100 m), switches **PoE+**, **fibra** entre pisos y edificios | Fibra **multimodo OM4/OM5** dentro del edificio, **monomodo OS2** entre edificios a km |
| **5 · WiFi** | **Primero capacidad, después cobertura**: APs según la gente, **2 cables Cat 6A** por AP | Tabla de APs por ocupación · WiFi 6/6E/7 · **VLAN de invitados** |
| **6 · IP y ruteo** | Una **VLAN y subred por servicio** (datos, voz, cámaras, WiFi, invitados, gestión). Ruteo entre sedes | Plan de direcciones **ordenado** (el número de sede en la IP) · **OSPF** adentro, **BGP** solo si hay dos ISP con AS propio |
| **7 · QoS y seguridad** | **Prioridad a la voz** y al tráfico **industrial (OT)**, después video y aplicaciones críticas. Firewall, segmentación y **separación IT / OT** | Marcar en la LAN (DSCP) y respetarlo en MPLS (bits **EXP/TC**) |
| **8 · Data center** | Dónde viven los servidores. **Tier** según cuánto puede parar | Tier III si **no puede parar por mantenimiento**; IV si tampoco ante fallas |

### Valores de referencia

Son **típicos de la industria**. Si el enunciado da otros, **usá los del enunciado**. Los **de la cátedra** están [arriba](#-cómo-lo-resuelve-la-cátedra-ppt-17-): **0,4 Mbps** por usuario en IT, **1,5 Mbps** en Internet, **≈ 1 Mbps** en tiempo real y **30 %** de reserva.

| Servicio | Consumo típico |
| --- | --- |
| Navegación, correo y ofimática en la nube | **0,5 a 1 Mbps** por usuario activo |
| Transacciones (cajas, POS, cajeros) | **Menos de 0,1 Mbps** por terminal |
| Telefonía IP | **~87 kbps** por llamada con G.711 (64 kbps de voz + cabeceras) · ~31 kbps con G.729 |
| Videoconferencia HD | **1,5 a 3 Mbps** por participante |
| Cámara 1080p (H.264) | **2 a 4 Mbps** por cámara |
| Simultaneidad típica | **50 a 70 %** de los usuarios activos · **1 de cada 4** hablando por teléfono · PPT 17: **50 %** en IT, **15 %** en tiempo real, **40 %** en Internet |
| Margen | **20 a 30 %** para picos y crecimiento (la PPT 17 usa **30 %**) |
| Enlaces comerciales | 10, 20, 50, 100, 200, 300, 500 Mbps, 1 Gbps |

### Criterios y cuentas que suman puntos 🔴

Son los que usa un diseño completo (como el del TP de la cursada). Escribí **cuál aplicás y por qué**.

| Criterio | Cómo se usa | Ejemplo |
| --- | --- | --- |
| **Utilización máxima del 80 %** | Enlace ≥ (tráfico × margen) / **0,8**, y el comercial siguiente. Deja lugar a ráfagas y a las colas de QoS | 34,5 Mbps: un enlace de 30 quedaría al **115 %**; uno de 50, al **69 %** → **50** |
| **Concurrencia por grupo de tráfico** | Cada servicio tiene su porcentaje de uso simultáneo, aplicado a **su** base (puestos con PC, operarios, teléfonos) | Corporativo 50 % de las PC · voz 10 % de los teléfonos (un call center, 70 %) · videoconferencia 10 % |
| **Separar WAN de Internet** | **Salida centralizada:** todo pasa por la WAN al firewall central (más control, WAN más grande). **Salida local:** cada sede sale a Internet y la WAN solo lleva lo que va al DC. Decí cuál elegís | **La PPT 17 usa salida local.** El ✍️ de abajo usa salida centralizada |
| **Internet como respaldo de la WAN** | Si cae el MPLS, lo crítico pasa por **IPsec sobre Internet**: el acceso a Internet = su tráfico propio + lo crítico de la WAN (con margen) | Navegación 54,6 + crítico 18,9 = 73,5 → **100 Mbps** |
| **La voz, con la cuenta** | G.711 con paquetes de 20 ms = **50 paquetes/s** de **218 bytes** (160 de voz + 12 RTP + 8 UDP + 20 IP + 18 Ethernet) | 50 × 218 × 8 = **87,2 kbps** por llamada |
| **Cámaras con grabación local (NVR)** | Por la WAN solo viaja lo que se mira **en vivo** o una grabación consultada | Mandar todas las cámaras a la central multiplica el enlace sin aportar nada |
| **Transacciones críticas** (lectores, POS, cajas) | Pocos KB: son críticas por **latencia**, no por volumen. Se protegen con **QoS y redundancia**, no con más ancho de banda | 0,05 Mbps por terminal |
| **DSCP → EXP** | El switch marca **DSCP** en la LAN; al entrar al MPLS, los **3 bits EXP** son **los 3 primeros bits del DSCP** | Voz **46 = 101**110 → EXP **5** · 34 → 4 · 24 → 3 · 18 → 2 · 10 → 1 |
| **Respaldos con costos OSPF** | El principal con costo bajo y cada respaldo más alto: OSPF usa el siguiente solo si cae el anterior, y vuelve solo | MPLS 10 · segundo MPLS 20 · IPsec por Internet 100 · 4G/5G 200 |
| **Disponibilidad de caminos en paralelo** | **A = 1 − (1 − A₁)(1 − A₂)…** si las fallas son independientes. Las **causas comunes** (energía, una obra, el DC) no se cubren sumando enlaces | MPLS 99,9 % + Internet 99,5 % = **99,9995 %** (~2,6 min por año) |
| **Horas de corte por año** | (1 − A) × 8.760 h | 99,9 % → **8,8 h** · 99,99 % → **53 min** · Tier I (99,671 %) → **28,8 h** |
| **Presupuesto PoE** | Sumar lo que consume cada equipo y compararlo con el del switch | Teléfono ~7 W, AP ~25 W, cámara ~12 W; un switch de 48 bocas PoE+ suele dar ~740 W |
| **UPS** | **S = P × 1,3 / 0,9** (30 % de margen, factor de potencia 0,9) y el tamaño comercial siguiente | 4.352 W → 6.286 VA → **8 kVA** |
| **Máscaras** | **/23** si la VLAN pasa de 254 hosts · **/30** en los enlaces punto a punto | 220 puestos + 25 % = 275 → /23 (510) |
| **L2VPN o L3VPN** | **L2VPN** (pseudowire): el MPLS es "un cable", cada enlace una /30 y **tu OSPF corre de punta a punta**. **L3VPN**: el operador rutea con **VRF** y hay que hablarle **BGP** | Con pocas sedes y ruteo propio, L2VPN es más simple |

### Ejemplo resuelto: empresa con casa central y 3 sucursales ✍️

**Enunciado (armado con el estilo de la cátedra):** una distribuidora tiene la **casa central** en CABA (**120 empleados** en 3 pisos, con el **data center** donde corren el ERP, el correo y la central telefónica IP) y **3 sucursales**: Rosario (**40**), Córdoba (**40**) y Mendoza (**20**). Usan **ERP, correo, navegación, telefonía IP, videoconferencias** y **cámaras** en las sucursales que se monitorean desde la central. Proponé la red y dimensioná los enlaces.

**Supuestos** (escribirlos siempre):
- 60 % de los empleados activos a la vez, a 0,5 Mbps cada uno;
- 1 de cada 4 empleados hablando por teléfono a la vez, con G.711 (87 kbps);
- videoconferencias HD a 2 Mbps cada una;
- cámaras de 2 Mbps; 4 por sucursal grande y 2 en la chica;
- **salida a Internet centralizada**: todo el tráfico de las sucursales pasa por la WAN hasta el firewall del data center (la PPT 17 usa **salida local**: las dos valen si lo escribís);
- 25 % de margen.

**Paso 2 · Ancho de banda de cada sucursal**

| Servicio | Rosario / Córdoba (40) | Mendoza (20) |
| --- | --- | --- |
| Datos (ERP, correo, navegación) | 24 × 0,5 = **12 Mbps** | 12 × 0,5 = **6 Mbps** |
| Telefonía IP | 10 × 87 kbps ≈ **0,9 Mbps** | 5 × 87 kbps ≈ **0,4 Mbps** |
| Videoconferencia | 2 × 2 = **4 Mbps** | 1 × 2 = **2 Mbps** |
| Cámaras hacia la central | 4 × 2 = **8 Mbps** | 2 × 2 = **4 Mbps** |
| **Subtotal** | **≈ 24,9 Mbps** | **≈ 12,4 Mbps** |
| **+25 %** | ≈ 31,1 Mbps | ≈ 15,5 Mbps |
| **Enlace** | **50 Mbps simétrico** | **20 Mbps simétrico** |

**Paso 2 · La casa central**
- **Puerto WAN** (recibe a las tres sucursales): 24,9 + 24,9 + 12,4 = 62,2 Mbps → +25 % ≈ 77,7 → **100 Mbps**.
- **Internet** (la central más la navegación de todas):
  - central: 72 activos × 0,5 = 36 Mbps, más 4 videoconferencias × 2 = 8 Mbps;
  - datos de las sucursales que salen a Internet (peor caso, todos): 12 + 12 + 6 = 30 Mbps;
  - total 74 Mbps → +25 % = 92,5 → **100 Mbps**, con **dos proveedores** distintos.

**Paso 3 · WAN**
- **Topología en estrella:** cada sucursal contra la central, donde está el data center.
- **Principal: VPN MPLS (L3VPN)** del proveedor. Da **QoS** para la voz y el video y un **SLA** con disponibilidad garantizada.
- **Respaldo: VPN IPsec sobre Internet** (fibra FTTH de otro proveedor) en cada sucursal.
- **SD-WAN** para manejar los dos enlaces: manda la voz por MPLS y, si se cae, pasa todo al respaldo sin intervención.

**Paso 4 · LAN de la casa central** (40 personas por piso)
- **Un rack por piso** (IDF) con **2 switches de 48 puertos PoE+ apilados**: 2 bocas por puesto (PC y teléfono) + APs + cámaras.
- **Cable horizontal Cat 6A**, **90 m como máximo** del rack a la boca (con los cordones, 100 m). Si pasa por el plafón con aire acondicionado, **plenum**.
- **Columna vertebral:** **fibra multimodo OM4** (u OM5) de cada piso al rack principal del data center, con **dos tendidos** por caminos distintos. Cable **riser** porque sube entre pisos.
- En las sucursales: un rack con switches PoE+ y el router del proveedor.

**Paso 5 · WiFi**
- Por piso hay 40 personas → **2 APs** según la tabla (26 a 50 personas = 2). Con **BYOD** (celular y notebook por persona), conviene **APs WiFi 6** por **OFDMA**.
- **2 cables Cat 6A por AP**, por caminos distintos, y alimentación **PoE+**.
- **Seguridad:** **WPA3** con **802.1X** (RADIUS) para empleados y una **VLAN de invitados** aislada.

**Paso 6 · Direcciones IP y ruteo**
- **Plan:** `10.<sede>.<VLAN>.0/24`. Central = 1, Rosario = 2, Córdoba = 3, Mendoza = 4. VLAN 10 datos, 20 voz, 30 cámaras, 40 WiFi corporativo, 50 invitados, 99 gestión.
  - Ejemplo: la voz de Córdoba es `10.3.20.0/24`.
  - Un /24 da **254** direcciones: sobra para 40 personas y deja **lugar para crecer**.
- **Ruteo:** con **L3VPN**, el proveedor rutea entre las sedes con **VRF y MP-BGP**. Adentro de la central, **OSPF** entre el núcleo y los pisos. Hacia Internet, **ruta por defecto** al firewall. **BGP** propio solo haría falta si la empresa tuviera su **AS** y sus IPs públicas con dos proveedores.

**Paso 7 · QoS y seguridad**
- **Prioridades:** 1) **voz** (sensible a latencia y *jitter*) → 2) video → 3) ERP → 4) navegación (*best effort*).
- La prioridad se marca en la LAN y el proveedor la respeta con los bits **EXP/TC** de MPLS.
- **Firewall** en la central (salida única a Internet), VLAN separadas y las **cámaras aisladas**.

**Paso 8 · Data center**
- El ERP es crítico: **Tier III** como mínimo (se puede hacer mantenimiento sin cortar), con UPS y generador. Si no se justifica uno propio, **colocation**.
- **Dos acometidas** (A y B) de **dos proveedores** por **caminos distintos**.

> 🔑 **La conclusión de la cátedra** (PPT de MPLS): dimensionar **no es solo el ancho de banda nominal**. Hay que considerar **concurrencia, picos, crecimiento, latencia, disponibilidad, criticidad y redundancia**. Y una red bien estructurada hoy permite sumar **SD-WAN, nube y automatización** después sin rehacerla.

### Subredes: cuántas direcciones tiene cada máscara

| Máscara | Direcciones | **Utilizables** (−2) | Uso típico |
| --- | --- | --- | --- |
| /24 | 256 | **254** | Una VLAN de una sede |
| /25 | 128 | **126** | |
| /26 | 64 | **62** | Una sede de 40 personas, ajustado |
| /27 | 32 | **30** | |
| /28 | 16 | **14** | Cámaras de una sucursal |
| /29 | 8 | **6** | Bloque de IPs públicas chico |
| /30 | 4 | **2** | Enlace punto a punto entre routers |

> **Fórmula:** utilizables = 2<sup>(32 − máscara)</sup> − 2. Se restan la dirección **de red** y la de **broadcast**. Para elegir: la máscara **más chica que alcance**, con lugar para crecer.

### Errores típicos del ejercicio

| Error | Lo correcto |
| --- | --- |
| Sumar a todos como si usaran todo a la vez | Aplicar un **porcentaje de simultaneidad** y escribirlo |
| Tomar KB como kb | **1 byte = 8 bits**. Los enlaces van en **bits** por segundo |
| Contratar el enlace justo o por debajo | **Margen** y redondear **para arriba** |
| Dar solo el número | Número **+ supuestos + tecnología + respaldo + QoS** |
| Olvidar que la central suma a las sucursales | Si el DC o la salida a Internet están en la central, su enlace **carga con el tráfico de todas** |
| Multimodo para unir edificios a 5 km | **Monomodo OS2**: la multimodo llega a **cientos de metros** |
| Cat 6 para un piso nuevo | **Cat 6A**: 10 Gbps a 100 m, y los APs WiFi 6/7 lo necesitan |
| Ubicar los APs solo por cobertura | **Por capacidad** (cuánta gente) y después cobertura |

---

## 2. MPLS y VPNs 🔴

### Qué es

**MPLS** le pone al paquete una **etiqueta corta** al entrar a la red del proveedor. Adentro, los routers **reenvían mirando solo la etiqueta**, sin leer la IP. Combina la **velocidad de la conmutación** con la **inteligencia del ruteo**.
- Es **"capa 2,5"**: la cabecera va **entre la de capa 2 y la de capa 3**.
- **Vino a resolver IP sobre ATM:** dos redes separadas, *overhead* de las celdas y un PVC por cada par de routers (**no escalaba**).

### Componentes y recorrido del paquete 🔴

```mermaid
flowchart LR
    CE1["CE<br/>cliente"] --> PE1["PE / LER<br/>PUSH según la FEC"]
    PE1 --> P1["P / LSR<br/>SWAP (LFIB)"]
    P1 --> P2["P / LSR penúltimo<br/>POP (PHP)"]
    P2 --> PE2["PE / LER<br/>recibe IP"]
    PE2 --> CE2["CE<br/>cliente"]
```

| Pieza | Qué hace |
| --- | --- |
| **CE** (*Customer Edge*) | Router del **cliente**. No sabe nada de MPLS |
| **PE / LER** (*Provider Edge / Label Edge Router*) | Borde del proveedor: decide la **FEC** y **pone la etiqueta** (push). Tiene las **VRF** de cada cliente |
| **P / LSR** (*Provider / Label Switching Router*) | Núcleo: **cambia la etiqueta** (swap) según su **LFIB**. **No conoce las VPN** |
| **FEC** | **Grupo de paquetes que se tratan igual** (mismo camino y prioridad). Se decide **una vez**, al entrar |
| **LFIB** | La **tabla** de cada LSR: etiqueta de entrada → operación, etiqueta de salida, interfaz |
| **LDP** | Protocolo con el que los LSR **se avisan qué etiqueta usar** (para ingeniería de tráfico, **RSVP-TE**) |
| **LSP** | El **camino** de etiquetas de punta a punta. Es **unidireccional** |
| **PHP** | El **penúltimo** router saca la etiqueta, así el PE de salida no hace dos búsquedas |

**Cabecera de 32 bits:** **Label (20) · EXP/TC (3, la prioridad para QoS) · S (1, fin de la pila) · TTL (8)**.

### VRF y las VPN de capa 2 y 3 🔴

- **VRF:** **varias tablas de ruteo** en el mismo router. Dos clientes pueden usar **las mismas IPs** (`192.168.1.0/24`) sin chocar.

| | **L2VPN** | **L3VPN** |
| --- | --- | --- |
| Transporta | **Tramas** Ethernet | **Paquetes IP** |
| Quién rutea | El **cliente** | El **proveedor** (VRF + **MP-BGP**) |
| Variantes | **VPWS** (punto a punto) · **VPLS** (multipunto, como un switch gigante) | — |
| Ejemplo | **Unir dos data centers** como si fuera un cable largo | **Casa central + sucursales** |

### VPN IP vs. VPN MPLS 🔴 *(final 06/07/26)*

| | **VPN IP** (IPsec sobre Internet) | **VPN MPLS** |
| --- | --- | --- |
| Dónde va | Por **Internet** | Por la **red del proveedor** |
| Cómo aísla | **Túneles cifrados** | **Etiquetas y VRF** (separación lógica, **sin cifrado** por defecto) |
| QoS y SLA | **No** (Internet es *best effort*) | **Sí**: bits EXP, ingeniería de tráfico, SLA |
| Recuperación | Lenta | **< 50 ms** con *Fast Reroute* |
| Costo | **Bajo** | **Alto** |
| Uso típico | **Respaldo**, sedes chicas | Tráfico **crítico** (voz, video, SCADA) |

### MPLS vs. VPN IP vs. SD-WAN 🔴

| | **MPLS** | **IP-VPN** | **SD-WAN** |
| --- | --- | --- | --- |
| Costo | Alto | Medio-alto | **Bajo** |
| Flexibilidad | Baja | Moderada | **Alta** |
| Recuperación | **Rápida** | Lenta | Rápida, por políticas |
| Seguridad | Segmentación, sin cifrado | Parecida a MPLS | **Cifrado y firewall** integrados |
| Nube | Limitada | Limitada | **Optimizada** |

> 🔑 **No hay una tecnología óptima para todo:** MPLS da **previsibilidad, QoS y SLA**; SD-WAN, **flexibilidad y costo bajo**. Lo habitual hoy es **combinarlas**: MPLS de principal y SD-WAN manejando un respaldo por Internet.

**Qué servicios da MPLS:** VPN multisede, **QoS**, convergencia de voz, video y datos, **ingeniería de tráfico**, conexión a data centers. **Unified MPLS:** una sola red del operador para VPNs, voz y TDM emulados, **backhaul móvil** e Internet.

---

## 3. WiFi 🔴

### Lo básico

- **IEEE 802.11** es la norma; **Wi-Fi** es la marca de la **Wi-Fi Alliance**, que **certifica** interoperabilidad.
- **RSSI:** la **potencia** de la señal (dBm: −50 excelente, −67 alcanza para voz, −80 muy débil). **SNR:** cuánto supera la señal al **ruido** (dB, más es mejor). **Hay que mirar los dos.**
- **Bandas:** **2,4 GHz** (más alcance, pocos canales, mucha interferencia) · **5 GHz** (más canales y velocidad, menos alcance) · **6 GHz** (espectro limpio, solo WiFi 6E y 7). **Más frecuencia = más capacidad y menos alcance.**

### Evolución y WiFi 4 / 5 / 6 🔴 *(final 01/07/26)*

| | **WiFi 4** (802.11n) | **WiFi 5** (802.11ac) | **WiFi 6** (802.11ax) | **WiFi 7** (802.11be) |
| --- | --- | --- | --- | --- |
| Año | 2009 | 2014 | 2019 (6E en 2020 suma 6 GHz) | 2024 |
| Bandas | 2,4 y 5 (**primera dual band**) | **Solo 5** | 2,4 y 5 | 2,4, 5 y 6 |
| Máximo teórico | 600 Mbps | ~6,9 Gbps | 9,6 Gbps | ~46 Gbps |
| Modulación | 64-QAM | 256-QAM | **1024-QAM** | **4096-QAM** |
| Novedad | **MIMO** | **MU-MIMO de bajada**, **beamforming** | **OFDMA**, MU-MIMO de subida y bajada, TWT | **320 MHz**, **MLO** (varias bandas a la vez) |
| Foco | Velocidad y alcance | Velocidad | **Eficiencia con muchos dispositivos** | AR/VR, latencia muy baja |

> 🔑 **Para el examen:** WiFi 4 trajo **doble banda y MIMO**; WiFi 5, **velocidad**; WiFi 6, **eficiencia** con muchos dispositivos (OFDMA); WiFi 7, **320 MHz, 4096-QAM y MLO**.

### Las tecnologías

| Tecnología | Qué hace | Para qué |
| --- | --- | --- |
| **MIMO** | Varias antenas, varios flujos a la vez (2×2, 4×4) | Más velocidad para un dispositivo |
| **MU-MIMO** | Las antenas atienden a **varios usuarios a la vez** | **Pocos usuarios pesados** (video 4K) |
| **OFDMA** | Parte el canal en **subcanales** y los reparte en una misma transmisión | **Muchos usuarios livianos** (IoT, chat) |
| **QAM** | Bits con amplitud y fase (1024-QAM = 10 bits por símbolo) | Más velocidad, **solo con buena señal** |
| **Beamforming** | Ajusta la fase de cada antena para **apuntar al cliente** | Mejor alcance y SNR. **No arregla un mal diseño** |

### Diseño 🔴

- **Regla de oro:** **primero capacidad** (cuántos dispositivos concurrentes) y **después cobertura**.
- **TSB-162-A:** celdas de **18,3 m × 18,3 m** con una boca en el centro; AP a **13 m** como máximo de la boca; **2 cables Cat 6A** por AP (10 Gbps cada uno, redundancia por caminos distintos); cable horizontal de **80 m** como máximo.
- **APs según la ocupación:** **1 cada 25 personas hasta 125** (126–200 → 9, 201–300 → 14, 301–400 → 18, hasta 500 → 21).
- **Buenas prácticas:** relevar requisitos · **survey predictivo y después físico** (mapas de calor) · APs WiFi 6/6E/7 con **PoE+** · canales sin solaparse (la controladora ajusta con **RRM**) · **WPA3 + 802.1X**, VLAN para invitados e IoT · QoS para voz y video · monitoreo continuo.

**WiFi para IoT:** WiFi común para video y tiempo real · **HaLow** (802.11ah, debajo de 1 GHz) para sensores a batería · **LPWAN** (LoRaWAN) para telemetría a kilómetros.

---

## 4. RAN 🔴

### Qué es y sus piezas

La **RAN** une el celular (**UE**) con el **núcleo** del operador **por radio**.

```mermaid
flowchart LR
    UE["📱 UE"] -- "aire" --> ANT["Antena"]
    ANT --- RRU["RRU<br/>analógico ↔ digital"]
    RRU -- "fronthaul<br/>(fibra)" --> BBU["BBU<br/>banda base"]
    BBU -- "backhaul<br/>(IP)" --> CORE["Core<br/>(EPC / 5GC)"]
```

- **RRU / RRH:** la radio; convierte **analógico ↔ digital**.
- **BBU:** el "cerebro": **codifica, modula**, asigna los recursos de radio.
- **Además de transmitir, la RAN gestiona:** recursos de radio, **interferencia**, **handover** (pasar de antena sin cortar) y **QoS**.

### Generaciones

| Gen. | Qué trajo |
| --- | --- |
| **1G** (80) | Voz **analógica** |
| **2G** (90) | Voz **digital (GSM)** y **SMS** |
| **3G** (2000) | **Datos móviles**, el smartphone |
| **4G / LTE** (2010) | **Todo IP**, más de 100 Mbps |
| **5G** (2020) | 1–10 Gbps, **baja latencia**, **IoT masivo**, RAN virtual, **slicing** |
| **6G** (investigación) | Nativa en la nube, **IA**, **satélites** |

### La RAN en OSI 🔴 *(pregunta de final)*

| Capa | Protocolo | Qué hace |
| --- | --- | --- |
| **3** | **RRC** | **Señalización**: establece, mantiene y libera la conexión; movilidad |
| **2** | **PDCP** | **Compresión** de cabeceras, **cifrado**, integridad |
| **2** | **RLC** | **Segmenta**, rearma y **retransmite** |
| **2** | **MAC** | **Asigna los recursos de radio** y aplica QoS |
| **1** | Interfaz aérea | Codificación de canal y **modulación** (QPSK, QAM) |

### PSK y QPSK 🔴

- **PSK:** la portadora **cambia de fase** entre valores fijos. **QPSK:** 4 fases → **2 bits por símbolo**, **robusta al ruido**.
- **QAM** (fase y amplitud) mete más bits, pero necesita **mejor señal**. La red elige sola según la calidad (**modulación adaptativa**).
- ⚠️ **La modulación no corrige errores** (eso es la codificación de canal y RLC). QPSK **comete menos** errores.

> 🎯 **"RAN y v-RAN en el modelo PSK" (final 01/07/26):** 1) qué es la RAN y sus piezas; 2) PSK está en la **capa física** y la ejecuta la **BBU**; 3) con **v-RAN**, ese procesamiento pasa a ser **software** en servidores comunes, partido en **DU y CU**.

### Arquitecturas 🔴

| | Qué cambia | Límite |
| --- | --- | --- |
| **Tradicional** | Todo junto en el sitio, **un fabricante** | No escala |
| **D-RAN** | **RRH en la torre**, BBU abajo, unidas por fibra | Cada BBU atiende **solo su** sitio |
| **C-RAN** | **BBU juntas** en un centro (*BBU hotel*) | Necesita **fronthaul** de fibra muy bueno |
| **Open RAN** | **Interfaces abiertas**: mezclar fabricantes | Integrar es más complejo |
| **v-RAN** | La BBU como **software** (**NFV aplicado a la RAN**): **DU** (capa 1 y MAC, cerca de la antena) y **CU** (RLC, PDCP, RRC, centralizada) | Necesita *edge cloud* y orquestación |

> 🔑 **C-RAN** junta las BBU **en un lugar**; **v-RAN** las vuelve **software**; **Open RAN** permite **distintos fabricantes**. Se combinan.

### 5G vs. LoRaWAN y *slicing*

| | **5G** | **LoRaWAN** |
| --- | --- | --- |
| Para qué | **Velocidad y baja latencia** | **Pocos datos a kilómetros** |
| Consumo | Alto | **Años con una batería** |
| Espectro | **Licenciado** | **Libre** |

- **Network slicing:** **redes virtuales independientes** sobre la misma infraestructura (un *slice* para IoT, otro para video, otro para servicios críticos).
- **No compiten, se complementan.**

---

## 5. NFV, MANO y SD-WAN 🔴

### NFV en una frase

Llevar funciones de red que eran **hardware propietario** (router, firewall, balanceador, **BNG**, **EPC**, BBU) a **software (VNF)** sobre **servidores comunes (COTS)**. Baja costos, escala rápido y permite automatizar.

| **Purpose-built** | **Software-based (NFV)** |
| --- | --- |
| Una función = un equipo | Varias funciones en el mismo hardware |
| Hardware propietario | Servidores estándar + capa de virtualización (VM o contenedor) |
| Caro, rígido | Rápido, escalable, **orquestado** |

### Los planos de la red 🔴

| Plano | Qué hace | Ejemplos |
| --- | --- | --- |
| **Gestión** | Cómo **operan** la red las personas y herramientas | CLI, API REST, SNMP |
| **Control** | **Decide los caminos** | OSPF, BGP (distribuido) · OpenFlow (centralizado, **SDN**) |
| **Datos** | **Mueve** los paquetes | Tablas de ruteo, DPDK |

> Con miles de funciones de software, **sin gestión automatizada la red es inmanejable**: por eso NFV pone el foco en la **gestión y la orquestación**.

### MANO 🔴

| Pieza | Qué gestiona |
| --- | --- |
| **NFVO** (orquestador) | El ciclo de vida de los **servicios** completos |
| **VNFM** | El ciclo de vida de **cada VNF** (crear, escalar, monitorear) |
| **VIM** | La **infraestructura** virtual: cómputo, almacenamiento y red (OpenStack, VMware, Kubernetes) |

> 🎯 **"Orquestación e IaaS" (final 01/07/26):** la **orquestación** automatiza aprovisionar, escalar, conectar y recuperar las cargas (en NFV, el **NFVO**). **IaaS** es recibir cómputo, almacenamiento y red **como servicio**, sin comprar hardware (**CAPEX → OPEX**). **OpenStack** es IaaS y hace de **VIM**.
>
> 🎯 **"NFV y SD-WAN" (final 06/07/26):** SD-WAN es una WAN con ruteo y políticas **por software** desde un **controlador central**, sobre varios enlaces (MPLS, Internet, 4G/5G). Es una **aplicación directa de NFV** (router, firewall y VPN como software en el borde) **y de SDN** (control centralizado).

### SD-WAN (PPT 18) 🔴

**Qué es:** aplicar **SDN a la WAN**. **Separa la lógica de control** (por dónde va cada tráfico) **de la infraestructura de transporte**: una misma WAN usa **a la vez** MPLS, Internet, fibra y 4G/5G, y decide con **políticas centralizadas**.

| | **Underlay** | **Overlay** |
| --- | --- | --- |
| Qué es | La infraestructura **física** de transporte | La red **lógica** armada encima, con túneles |
| Ejemplos | MPLS, Internet, fibra, 4G/5G, Ethernet, banda ancha | Ruteo, segmentación, políticas, seguridad, QoS |

**El cambio clave: del ruteo por destino al ruteo por políticas.**
- **Ruteo tradicional:** IP destino → tabla de ruteo → *next hop* → interfaz. Una videollamada y una descarga hacia el mismo destino **van por el mismo camino**.
- **SD-WAN:** aplicación, usuario, destino y rendimiento → **política** → **selección del camino** → forwarding.
- **No elimina el ruteo IP:** le suma **una capa de decisión arriba**.
- La red pasa de **device-centric** (configurar router por router) a **policy-centric** (definir el comportamiento una vez y distribuirlo).

**Qué hace:**
- **Application networking:** distingue el tráfico por aplicación. Voz → baja latencia y *jitter* · video → ancho de banda · ERP → disponibilidad · backup → menor prioridad.
- **Selección dinámica de caminos:** mide **latencia, *jitter*, pérdida, disponibilidad y ancho de banda** de cada enlace.
- **SLA routing:** umbrales por aplicación (por ejemplo, voz con latencia < X, *jitter* < Y y pérdida < Z). Si un enlace deja de cumplirlos, el tráfico pasa a otro. El ruteo ya no mira solo **si se llega**, sino **con qué calidad**.
- **Segmentación:** varias redes lógicas aisladas sobre la misma física (corporativa, voz, invitados, IoT), cada una con sus políticas.
- **Gestión centralizada:** configuración consistente, automatización, cambios masivos y monitoreo.

**Ejemplo de la PPT:** una sucursal con **MPLS + Internet + 5G**. La voz va por el camino con **menos *jitter***, el video por el de **más capacidad**, el ERP por el que **cumpla el SLA**, el backup por **Internet** y lo crítico por **MPLS**. Distintos flujos usan **caminos distintos al mismo tiempo**.

**Hacia dónde va** (cierre de la PPT): redes con **IA** que se optimizan solas, **predicen fallas**, se **autorreparan** (*self-healing*) y detectan amenazas, hasta llegar a **redes autónomas**: el operador define objetivos y la IA decide cómo cumplirlos (*Network as Code* + IA).

> 🎯 **Si te lo preguntan:** "SD-WAN aplica SDN a la WAN: separa el **underlay** (los enlaces físicos: MPLS, Internet, 5G) del **overlay** (túneles, políticas y segmentación). El camino ya no depende solo del destino: se elige **por aplicación y según el estado de cada enlace** (latencia, *jitter*, pérdida), con umbrales de **SLA**. Se administra **centralizado, por políticas**."

### Edge, fog y cloud 🔴

| Nivel | Qué hace |
| --- | --- |
| **Edge** | En el dispositivo o al lado: **tiempo real**, control local |
| **Fog** | Capa **intermedia** (sitios regionales, MEC): **junta y filtra** datos de muchos sensores, sigue andando si se corta la conexión |
| **Cloud** | Grandes data centers: **analítica, IA, orquestación**, almacenamiento masivo |

**Hacia dónde va:** de **VNF** (en VMs) a **CNF** (en contenedores), con **IA** en la operación (**AIOps**) hacia **redes autónomas**. **Deterministic driven:** red con comportamiento **predecible** (latencia, *jitter* y pérdidas bajo control).

---

## 6. IoT y redes industriales 🟠

### Conceptos

| | |
| --- | --- |
| **IoT** | Conectar y **monitorear** objetos |
| **IIoT** | Conectar y **optimizar procesos industriales**: la red **controla** cosas físicas |
| **LPWAN** | **Muchos** dispositivos, **bajo consumo**, **largo alcance** (LoRaWAN, Sigfox, NB-IoT) |

- **No hay una tecnología que sirva para todo:** un sensor de humedad que manda un dato cada 15 minutos → **LPWAN**; una cámara → WiFi, Ethernet o 5G; control de movimiento → red **determinística** (PROFINET).
- **LoRa vs. LoRaWAN** 🔴: **LoRa** es la **modulación** (capa física); **LoRaWAN** es el **protocolo y la arquitectura de red** (dispositivos, gateways, servidores).
- **IT vs. OT:** IT maneja información; **OT controla procesos físicos** (si falla, **se para la producción**). Converger **no** es conectar todo a Internet.
- **Una red industrial exige:** disponibilidad (redundancia, **anillo con MRP**), latencia y *jitter* acotados, **determinismo**, robustez ambiental.

### Protocolos

| Protocolo | Qué es |
| --- | --- |
| **Modbus** | Cliente-servidor, simple y abierto (1979). **RTU** (serie), **TCP** (puerto **502**). ⚠️ **Sin autenticación ni cifrado** |
| **HART** | Señal digital **FSK sobre el lazo 4–20 mA**: suma diagnóstico sin cambiar la instalación analógica |
| **PROFINET** | Ethernet industrial **determinístico**: **RT** (ms) e **IRT** (< 1 ms). Los datos cíclicos van **directo sobre capa 2**, sin IP ni TCP |
| **MQTT** | Mensajería liviana **publish/subscribe** con un **broker** |
| **OPC UA** | Interoperabilidad **entre fabricantes** con **significado** de los datos (semántica) y seguridad integrada |

**Modelo de capas de una planta:** 1 campo (sensores) → 2 control (**PLC**) → 3 supervisión (**SCADA**, HMI) → 4 operaciones (**MES**) → 5 empresa (**ERP**).

---

## 7. Lo de la primera parte que se usa en el diseño

| Decisión | Respuesta | Guía |
| --- | --- | --- |
| Unir **edificios o sedes a kilómetros** | **Monomodo OS2** (núcleo 9 µm, láser 1310/1550 nm) | [05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md) |
| Fibra **dentro del edificio o del DC** | **Multimodo OM4**, u **OM5** (SWDM, 4 longitudes de onda por hilo) si se piensa en 400G/800G | [05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md) |
| Cableado de **puestos y APs** | **Cat 6A** (500 MHz, **10 Gbps a 100 m**). Cat 6 solo llega a 10G hasta ~55 m | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| Largo del canal de cobre | **100 m** = 90 m de horizontal + cordones | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| Alimentar AP, teléfono o cámara | **PoE** (15 / 30 / 60 / 90 W) | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| Ambiente con **mucho ruido eléctrico** | **S/FTP** con puesta a tierra, o fibra | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| Cable entre **plafón y losa** / que **sube entre pisos** | **Plenum** / **riser** | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| DC que **no puede parar por mantenimiento** | **Tier III** (si tampoco ante fallas, **Tier IV**) | [06](06%20-%20Redes%20en%20el%20centro%20de%20datos.md) |
| Salir a **toda Internet** | **Tránsito IP** (pago). El **peering** es directo y sin pago, solo con las rutas del otro | [08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md) |
| Ruteo **dentro** de la empresa | **OSPF** (IGP, estado de enlace, costo por ancho de banda) | [09](09%20-%20Enrutamiento%20est%C3%A1tico%20y%20din%C3%A1mico%20%28BGP%20y%20OSPF%29.md) |
| Ruteo **entre sistemas autónomos** | **BGP** (EGP, por políticas) | [09](09%20-%20Enrutamiento%20est%C3%A1tico%20y%20din%C3%A1mico%20%28BGP%20y%20OSPF%29.md) |
| Voz en tiempo real | Va por **UDP** (RTP): no conviene retransmitir lo que llega tarde | [11](11%20-%20Datagrama%20IP%2C%20TCP%20y%20UDP.md) |
| Separar tráficos en el mismo switch | **VLAN** (802.1Q) | [07](07%20-%20Redes%20legacy%20y%20protocolos%20de%20capa%202.md) |

---

## 8. No confundir

| Esto | No es esto |
| --- | --- |
| **CE / PE / P**: mirada del **servicio** (cliente o proveedor) | **LER / LSR**: mirada de **MPLS** (etiqueta o conmuta) |
| **L2VPN**: el proveedor lleva **tramas**, rutea el cliente | **L3VPN**: el proveedor **rutea** con VRF |
| **VPN MPLS**: separación lógica, **sin cifrado**, con SLA | **VPN IP (IPsec)**: **cifrada** por Internet, sin SLA |
| **OFDMA**: reparte **frecuencia** entre muchos usuarios chicos | **MU-MIMO**: reparte **antenas** entre pocos usuarios grandes |
| **MIMO**: varias antenas para **un** usuario | **MLO**: varias **bandas** a la vez (WiFi 7) |
| **RSSI**: potencia | **SNR**: señal contra ruido |
| **C-RAN**: BBU **centralizadas** | **v-RAN**: BBU como **software** |
| **DU**: tiempo real, cerca de la antena | **CU**: RLC, PDCP y RRC, centralizada |
| **Fronthaul**: RRU ↔ BBU | **Backhaul**: BBU ↔ core |
| **LoRa**: modulación | **LoRaWAN**: protocolo de red |
| **Edge**: en el dispositivo | **Fog**: capa intermedia que junta datos |
| **VNF**: función de red en una **VM** | **CNF**: en un **contenedor** |
| **NFV**: la función se vuelve **software** | **SDN**: el **control** se centraliza y programa |
| **MQTT**: distribuye mensajes (pub/sub) | **OPC UA**: da **significado** a los datos |

---

## 9. Ojo con esto (errores típicos y de las PPTs)

| Error común | Lo correcto |
| --- | --- |
| MPLS es capa 3 | Es **capa 2,5** |
| MPLS cifra el tráfico | **No**: aísla con etiquetas y VRF. Si hace falta cifrado, IPsec encima |
| El orden de la cabecera MPLS es TTL · S · EXP · Label (dibujo de la PPT) | **Label (20) · EXP (3) · S (1) · TTL (8)** |
| La operación del medio se llama "switch" (PPT) | **Push, swap y pop** |
| El TTL de MPLS "sustituye" al de IP (PPT) | Se **copia** al entrar y vuelve a IP al salir |
| WiFi 6 es "más rápido" y nada más | Su foco es la **eficiencia** con muchos dispositivos (**OFDMA**) |
| "WiFi 1, 2 y 3" (PPT) | La numeración oficial arranca en **WiFi 4** |
| MLO es una forma de MIMO (PPT) | MLO es usar **varias bandas a la vez** |
| Celdas TSB-162-A de "18,3 m²" | **18,3 m × 18,3 m** (60 × 60 pies) |
| El beamforming arregla la cobertura | Mejora **enlaces puntuales**; no arregla un mal diseño |
| QPSK "corrige errores" (PPT y final resuelto) | La modulación **no corrige**: es **robusta al ruido** |
| La BBU se parte en vBBU, vDU, vCU y VPC (PPT) | Se parte en **dos: DU y CU**. El VPC es el **núcleo** |
| Open RAN lo impulsó Nokia (PPT) | La **O-RAN Alliance** la fundaron **operadores** (2018) |
| El hipervisor es la capa de orquestación | El hipervisor **virtualiza**; la orquestación es otra capa (NFVO, Kubernetes) |
| "EtherNet/IP" = Ethernet + IP (PPT de IoT) | **EtherNet/IP** es **otro protocolo industrial** (CIP sobre Ethernet), competidor de PROFINET |
| Modbus es seguro | **No tiene autenticación ni cifrado** propios |
| SD-WAN reemplaza el ruteo IP | **No**: el ruteo sigue; SD-WAN suma una **capa de políticas** encima (PPT 18) |
| Copiar los enlaces de Internet de la PPT 17 (1–2 Gbps para 150 Mbps calculados) | Son **mucho más grandes que la cuenta** y cambian entre láminas. Si vas muy por encima del cálculo, **justificalo** |

---

## 10. Preguntas para practicar (sin mirar)

### Ejercicios para practicar

**Ejercicio A.** Una cadena de **farmacias** tiene una casa central con **60 empleados** y el data center, y **5 sucursales de 10 empleados** cada una, con **2 cajas** (transacciones), **telefonía IP** y **3 cámaras** monitoreadas desde la central. Proponé la WAN y dimensioná los enlaces de una sucursal y de la central.
> **Pista de corrección:** por sucursal, datos 6 × 0,5 = 3 Mbps · cajas 2 × 0,1 = 0,2 · voz 3 × 87 kbps ≈ 0,26 · cámaras 3 × 2 = 6 → ≈ 9,5 Mbps → +25 % ≈ 11,8 → **20 Mbps**. La central suma las 5 sucursales (≈ 47 Mbps) a su propio consumo. Principal **MPLS**, respaldo **VPN IPsec** con SD-WAN, **QoS** para voz y transacciones, enlace **simétrico**.

**Ejercicio B.** Una **fábrica** tiene una planta a **3 km** de las oficinas, con **sensores de temperatura** dispersos en un campo, **PLC** y una **red de cámaras**. Proponé los medios físicos y las tecnologías.
> **Pista de corrección:** **fibra monomodo OS2** entre planta y oficinas (3 km) · en planta, **Ethernet industrial** en **anillo con MRP** y **PROFINET** para el control · sensores del campo con **LoRaWAN** (pocos datos, batería) · cámaras por **Cat 6A con PoE** · **gateway edge** que pase los datos de planta a **MQTT** · la red de planta (OT) **segmentada** de la de oficinas (IT), con firewall.

**Ejercicio C.** Un piso de oficinas de **35 m × 35 m** con **150 personas**: ¿cuántos APs y qué cableado?
> **Pista de corrección:** por **capacidad**, 126 a 200 personas → **9 APs**. Por cobertura, celdas de 18,3 m → 2 × 2 = 4 celdas: **manda la capacidad**. **2 Cat 6A** por AP, **PoE+**, APs **WiFi 6/6E**, survey predictivo y después físico.

**Ejercicio D (el de la cátedra).** Rehacé **sin mirar** la sede de **Neuquén** de la PPT 17: **80 personas** y operación industrial (**SCADA**). Usuarios concurrentes por grupo, Mbps, total, + 30 %, enlace WAN y enlace de Internet. Después, el diseño de la sede.
> **Pista de corrección:** IT 40 × 0,4 = 16 · tiempo real 12 · OT 15 · Internet 32 × 1,5 = 48 · gestión 3 → **94 Mbps** → + 30 % ≈ **122**. Por la WAN viajan 16 + 12 + 15 + 3 = **46 Mbps** → al 80 % de uso, ~ 75 → **100 Mbps**. Internet sale **local** (48 + 30 % ≈ 62 → 100 Mbps como mínimo; la PPT propone 300–500). Diseño: router → firewall → switch L3, **switches industriales** para OT, **SCADA con prioridad crítica**, **IT y OT en VLAN separadas** con firewall entre ellas.

### Teoría

**MPLS**
1. Componentes de una red MPLS y el recorrido de un paquete (push, swap, pop, PHP).
2. Campos de la cabecera y para qué sirve cada uno.
3. ¿Qué es una VRF? L2VPN vs. L3VPN con un ejemplo.
4. 🎯 Diferencias entre **VPN IP** y **VPN MPLS**.
5. Compará MPLS, IP-VPN y SD-WAN.

**WiFi**
6. 🎯 Evolución de WiFi y comparación de **WiFi 4, 5 y 6**.
7. OFDMA vs. MU-MIMO. ¿Qué es el beamforming?
8. 🎯 ¿Cómo diseñás una red WiFi para *n* usuarios? ¿Cuántos Cat 6A por AP y por qué?

**RAN**
9. 🎯 **RAN y v-RAN en el modelo PSK.**
10. 🎯 Los protocolos de la RAN según **OSI**.
11. Tradicional, D-RAN, C-RAN, Open RAN y v-RAN.
12. 5G vs. LoRaWAN. ¿Qué es el *network slicing*?

**NFV**
13. 🎯 **Orquestación e IaaS.**
14. 🎯 **NFV y su relación con SD-WAN.**
15. ¿Qué es MANO? NFVO, VNFM y VIM.
16. Planos de gestión, control y datos. Edge vs. fog vs. cloud.

**IoT**
17. 🎯 LoRa vs. LoRaWAN. IoT vs. IIoT.
18. Modbus vs. HART. ¿Por qué PROFINET es determinístico?
19. MQTT vs. OPC UA.

**SD-WAN**
20. 🎯 ¿Qué es SD-WAN? **Underlay vs. overlay**.
21. ¿En qué cambia el forwarding respecto del ruteo tradicional? ¿Elimina el ruteo IP?
22. ¿Qué es el **SLA routing**? Dá un ejemplo con una sucursal que tiene MPLS, Internet y 5G.

---

<sub>⚙️ Armado con las guías 10 y 13 a 16 (PPTs de las clases #12 BIS a #16 de 2026, cátedra Volpi / Giorgi / Llasat), los finales del 01/07/26 y del 06/07/26 y el ejercicio de dimensionamiento de los parciales de esta cursada. El ejemplo de la empresa con 3 sucursales y los ejercicios para practicar están armados para este resumen con el estilo de la cátedra; los valores de consumo son de referencia de la industria. El aviso "el segundo parcial es un mini dimensionamiento" sale de apuntes de clase de un alumno de esta cursada.</sub>
