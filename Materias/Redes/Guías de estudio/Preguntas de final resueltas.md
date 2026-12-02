# 🎓 Preguntas de final resueltas — Redes

> Todas las preguntas de **final** que conseguimos, con una **respuesta modelo corta** y el enlace a la guía donde está el desarrollo.
> **Fuentes:**
> - los finales del **01/07/26** y **06/07/26** (recopilación de 1C 2026);
> - el anexo "Preguntas de final" de la Notion *Apuntes de Redes*;
> - las preguntas tipo final del repo de apuntes de 1C 2026;
> - la lista "Lo que van a tomar" que circuló antes de esos finales.
>
> Todo está en `Material extra/`. Las respuestas que circulan tienen errores: acá están corregidas, y la tabla [Errores en las respuestas que circulan](#-errores-en-las-respuestas-que-circulan) dice cuáles.

---

## 🧭 Cómo es el final

- **Teórico y práctico**, de unas **2 horas** (según los apuntes de clase de 2C 2026).
- Los dos finales de 1C 2026 tuvieron **5 consignas de desarrollo** cada uno, del estilo "explicar", "comparar" o "sintetizar diferencias".
- **Entra todo el programa:** lo del parcial (temas 01 a 12) **más** lo de después: **MPLS, WiFi, RAN, NFV ampliado e IoT** (guías 10 y 13 a 16).
- **Patrón:** en cada final hubo **2 o 3 preguntas de los temas nuevos** (RAN, WiFi, MPLS, NFV) y **2 o 3 de los clásicos** (fibra, SDH, cobre, peering).

### Qué priorizar

| Prioridad | Tema | Por qué | Guía |
| --- | --- | --- | --- |
| 🔴 | **MPLS**: componentes, recorrido del paquete, VRF, L2VPN vs. L3VPN | En los dos finales y en todas las listas | [14](14%20-%20MPLS%20y%20VPNs.md) |
| 🔴 | **WiFi**: evolución, WiFi 4/5/6, beamforming, diseño por capacidad | Final 01/07 y listas | [15](15%20-%20Redes%20WiFi.md) |
| 🔴 | **RAN y v-RAN**, modelo OSI de la RAN, PSK | Final 01/07 y listas | [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) |
| 🔴 | **NFV**: orquestación, IaaS, MANO, SD-WAN | En los dos finales | [10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md) |
| 🔴 | **Fibra**: OM4 vs. OM5, OS2 vs. OM3/OM4 | En los dos finales | [05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md) |
| 🟠 | **SDH vs. SONET**, E1/T1 | Final 01/07 | [02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md) |
| 🟠 | **Peering vs. tránsito**, BGP vs. OSPF | Final 06/07 y Notion | [08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md) y [09](09%20-%20Enrutamiento%20est%C3%A1tico%20y%20din%C3%A1mico%20%28BGP%20y%20OSPF%29.md) |
| 🟠 | **Par trenzado** y Cat 6 vs. Cat 6A | Final 06/07 | [04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md) |
| 🟠 | **IoT**: LoRa vs. LoRaWAN, HaLow, 5G vs. LoRaWAN, 6G y *slicing* | Listas | [13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md) y [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) |
| 🟠 | **El TP**: el cálculo del ancho de banda por aplicación | Notion | [Parciales anteriores](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo) |
| 🟢 | Hamming, OSI vs. TCP/IP, capa 2 legacy, Tiers, QoS, clases IP y /29, FDM vs. WDM, TCP vs. UDP, Ethernet 802.3 | Notion | Guías 02 a 11 |

---

## 📝 Final del 01/07/26

**1. Explicar los conceptos de RAN y v-RAN en el modelo PSK.**
- **RAN:** la red de acceso por radio que une el celular (**UE**) con el core del operador. Está hecha de antena, **RRU** (analógico ↔ digital) y **BBU** (procesamiento de banda base), unidas por **fronthaul**. Además de transmitir, gestiona los recursos de radio, la interferencia, el *handover* y la QoS.
- **PSK** es la modulación de la **capa física** (la interfaz aérea): la portadora **cambia de fase** entre estados fijos. **QPSK** usa 4 fases, así que lleva **2 bits por símbolo**; es robusta al ruido. La ejecuta la **BBU**.
- **v-RAN:** las funciones de la BBU (la modulación PSK incluida) pasan a ser **software sobre servidores COTS**, partidas en **vDU** (capa 1 y MAC, cerca de la antena) y **vCU** (RLC, PDCP y RRC, centralizada). Es **NFV aplicado a la RAN**: escala según la demanda y habilita 5G y el *slicing*.
- → [Guía 16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md)

**2. Explicar brevemente la evolución de WiFi y comparar WiFi 4, 5 y 6.**
- **Evolución:** IEEE 802.11, certificado por la Wi-Fi Alliance. 802.11b (11 Mbps, 2,4 GHz) → a/g (54 Mbps) → **WiFi 4** (2009) → **WiFi 5** (2014) → **WiFi 6** (2019) → 6E (suma 6 GHz) → **WiFi 7** (2024: 320 MHz, 4096-QAM, MLO).
- **WiFi 4 (802.11n):** **primera dual band** (2,4 y 5 GHz), **MIMO**, hasta 600 Mbps.
- **WiFi 5 (802.11ac):** **solo 5 GHz**, ~6,9 Gbps, **MU-MIMO de bajada** y **beamforming** estandarizado. Más velocidad, menos alcance.
- **WiFi 6 (802.11ax):** 2,4 y 5 GHz, 9,6 Gbps, **1024-QAM**, **OFDMA** y MU-MIMO de subida y bajada. Su foco es la **eficiencia con muchos dispositivos** a la vez, más que la velocidad.
- → [Guía 15](15%20-%20Redes%20WiFi.md)

**3. Sintetizar las diferencias entre OM4 y OM5.**
- Las dos son **multimodo** con núcleo de **50 µm**.
- **OM4:** optimizada para **una sola longitud de onda** (850 nm). Para tener más capacidad hay que sumar **más fibras en paralelo**.
- **OM5** (*wideband*): soporta **SWDM**, es decir, **4 longitudes de onda entre 850 y 940 nm por el mismo hilo**. Multiplica la capacidad sin más cables y llega un poco más lejos en algunas aplicaciones (≈150 m contra ≈100 m).
- Conviene en data centers nuevos si la diferencia de costo es chica.
- → [Guía 05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md)

**4. Explicar el concepto de orquestación e IaaS.**
- **Orquestación:** **automatizar** el aprovisionamiento, el escalado, la conexión y la recuperación de las cargas (VM, contenedores o VNF) según un modelo de servicio.
  - En NFV la hace el **NFVO**, dentro de **MANO** (con el VNFM y el VIM).
  - Herramientas: Kubernetes, OpenStack Heat, Ansible.
- **IaaS** (*Infrastructure as a Service*): recibir **cómputo, almacenamiento y red como servicio** bajo demanda, sin comprar hardware. Se pasa de **CAPEX a OPEX**.
  - **OpenStack** es una plataforma IaaS y en NFV cumple el rol de **VIM**.
- → [Guía 10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md)

**5. Explicar las diferencias entre las redes de transmisión SDH y SONET.**
- Las dos son **jerarquías digitales sincrónicas** de capa 1 para transportar mucho tráfico **sobre fibra**. Son **equivalentes**; cambian el **origen** y los **nombres**.
- **SDH:** europea e internacional (la que se usa en Argentina). La unidad base es el **STM-1 = 155,52 Mbps** y escala ×4: STM-4, STM-16, STM-64.
- **SONET:** norteamericana. Usa niveles **OC** (*Optical Carrier*). Su base, **STS-1/OC-1, es de 51,84 Mbps**, y **OC-3 = STM-1** (155,52 Mbps).
- En el acceso, SDH transporta **E1** (2,048 Mbps, 32 canales) y SONET transporta **T1** (1,544 Mbps, 24 canales).
- → [Guía 02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md)

---

## 📝 Final del 06/07/26

**1. Explicar las diferencias entre tránsito IP y peering.**
- **Peering:** dos redes intercambian tráfico **directamente y sin pagar**, normalmente en un **IXP**. Solo se intercambian **las rutas propias** (y las de sus clientes), no todo Internet. Baja la latencia y el costo.
- **Tránsito IP:** se le **paga** a un carrier más grande. Uno anuncia su bloque de IPs por **BGP** y el carrier le da **las rutas de todo Internet**, incluidos destinos a los que no llega por peering.
- → [Guía 08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md)

**2. Diferencias entre VPN IP y VPN MPLS.**
- **VPN IP** (IPsec sobre Internet): crea **túneles cifrados** sobre la red pública. Es **barata** y fácil de desplegar, pero **no tiene QoS ni SLA**: va por Internet, donde manda el "mejor esfuerzo".
- **VPN MPLS:** la arma el **proveedor** dentro de **su** red, con **etiquetas** ("capa 2,5") y **VRF** para aislar a cada cliente.
  - **No cifra** por defecto: la privacidad viene de la **separación lógica**.
  - Da **QoS** (bits EXP), **ingeniería de tráfico**, **recuperación rápida** (< 50 ms) y un **SLA** contractual.
  - Puede ser **L2VPN** (el proveedor transporta tramas y el cliente rutea) o **L3VPN** (el proveedor rutea con VRF y MP-BGP).
- **Cuándo conviene cada una:** MPLS para tráfico crítico (voz, video, SCADA) y VPN IP como **respaldo** o para sedes chicas.
- → [Guía 14](14%20-%20MPLS%20y%20VPNs.md)

**3. Diferencias entre las fibras OS2 y OM3/OM4.**

| | **OS2** | **OM3 / OM4** |
| --- | --- | --- |
| Tipo | **Monomodo** | **Multimodo** |
| Núcleo | **~9 µm**: la luz viaja en **un solo modo** | **50 µm**: viajan **muchos modos** (dispersión modal) |
| Fuente de luz | Láser, 1310/1550 nm | VCSEL, 850 nm |
| Distancia | **Kilómetros** (decenas sin repetidor) | **Cientos de metros**; la OM4 llega más lejos que la OM3 a la misma velocidad |
| Uso | Backbone, enlaces entre edificios y sedes | Dentro del **data center** y la LAN |
| Costo | Fibra barata, **ópticas caras** | Fibra más cara, **ópticas baratas** |

→ [Guía 05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md)

**4. Explicar NFV y cómo se relaciona con SD-WAN.**
- **NFV:** llevar funciones de red que eran **hardware propietario** (router, firewall, balanceador, BNG, EPC) a **software (VNF) sobre servidores COTS**. Se gestiona con **MANO**. Baja el costo, escala rápido y permite automatizar.
- **SD-WAN** es una **aplicación directa** de NFV y SDN:
  - las funciones del borde de la sucursal (router, firewall, VPN) son **software**;
  - un **controlador central** define políticas y elige el camino por aplicación sobre **varios enlaces** (MPLS, Internet, 4G/5G);
  - resultado: costo bajo, flexibilidad, cifrado integrado y conmutación por error automática.
- → [Guía 10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md)

**5. Explicar los tipos de cable de par trenzado y las diferencias entre Cat 6 y Cat 6A.**
- **Tipos** (blindaje general / blindaje por par):
  - **U/UTP:** sin blindaje. Oficinas sin interferencia.
  - **F/UTP (FTP):** una **lámina general** para todos los pares. Protege del **ruido externo** (fábricas).
  - **U/FTP (STP):** **blindaje por par**. Reduce la diafonía entre pares.
  - **S/FTP:** **malla general + blindaje por par**. La máxima protección y el más caro (industria, entornos muy ruidosos).
  - **SF/UTP:** **malla + lámina general**, pares sin blindaje individual.
- **Cat 6:** **250 MHz**. 1 Gbps a 100 m; **10 Gbps solo hasta ~55 m**.
- **Cat 6A:** **500 MHz**. **10 Gbps a 100 m**. Es lo recomendado para proyectos nuevos y para los APs WiFi 6/7.
- → [Guía 04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md)

---

## 📚 Otras preguntas de final que circulan

| Pregunta | Respuesta en dos líneas | Guía |
| --- | --- | --- |
| **Componentes de una red MPLS y su ruteo básico.** ¿Para qué servicios se usa? | CE → PE/LER (push según la FEC) → P/LSR (swap con la LFIB) → penúltimo (pop, **PHP**) → PE → CE. Cabecera de 32 bits. Servicios: **VPN multisede, QoS, ingeniería de tráfico, convergencia y backbone** de operadores | [14](14%20-%20MPLS%20y%20VPNs.md) |
| **¿Cómo se estructuran los protocolos de la RAN según OSI?** | Capa 3: **RRC** (señalización y conexión). Capa 2: **PDCP** (compresión y cifrado), **RLC** (segmentación y retransmisión), **MAC** (recursos y QoS). Capa 1: interfaz aérea (modulación) | [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) |
| **¿Cuál es el mejor diseño WiFi para n usuarios concurrentes?** | **Primero capacidad, después cobertura.** Celdas TSB-162-A de 18,3 m × 18,3 m, **APs según la ocupación** (1 cada 25 hasta 125 personas), **2 cables Cat 6A** por AP, APs WiFi 6/7 (OFDMA, MU-MIMO, beamforming) y survey predictivo + físico | [15](15%20-%20Redes%20WiFi.md) |
| **¿Cuántos cables Cat 6A van a cada AP?** | **Dos**, por **caminos distintos**: redundancia física y 10 Gbps cada uno | [15](15%20-%20Redes%20WiFi.md) |
| **Explicar Hamming con un ejemplo práctico** | Bits de paridad en las posiciones **potencia de 2**; 2ᵏ ≥ m + k + 1. Con 4 bits de datos van 3 de paridad. El **síndrome** da la posición del error | [02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md) |
| **Modelo OSI vs. TCP/IP** | 7 capas teóricas contra 4 prácticas: **Acceso a la red** = física + enlace; **Internet** = red; **Transporte** = transporte; **Aplicación** = sesión + presentación + aplicación | [03](03%20-%20Redes%20de%20datos%20y%20modelo%20de%20capas%20%28OSI%29.md) |
| **BGP y su comparación con OSPF** | BGP es **EGP**: une **sistemas autónomos** con **políticas** (vector de rutas). OSPF es **IGP**: dentro de un AS, **estado de enlace** con Dijkstra y costo por ancho de banda | [09](09%20-%20Enrutamiento%20est%C3%A1tico%20y%20din%C3%A1mico%20%28BGP%20y%20OSPF%29.md) |
| **Monomodo vs. multimodo. Usos. OM4 vs. OM5** | Ver el final del 01/07 (pregunta 3) y el del 06/07 (pregunta 3) | [05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md) |
| **Protocolos de capa 2: TDM, ATM, Frame Relay** | **TDM**: ranuras de tiempo (E1 = 32 × 64 kbps). **ATM**: **celdas fijas de 53 bytes** (48 + 5), QoS nativa (CBR, VBR, ABR, UBR). **Frame Relay**: tramas variables sobre PVC, sucesor de X.25 | [07](07%20-%20Redes%20legacy%20y%20protocolos%20de%20capa%202.md) |
| **Data centers: clasificación, tolerancia a fallas y un ejemplo** | Enterprise, cloud/hiperescala, colocation, edge. **Tiers I a IV** (TIA-942 / Uptime): el III permite **mantenimiento concurrente** y el IV es **tolerante a fallas** | [06](06%20-%20Redes%20en%20el%20centro%20de%20datos.md) |
| **Virtualización 2.0 y cómo se aplica a NFV** | Hipervisor sobre x86 → VMs → nube → contenedores. NFV lleva eso a la red: **VNF** (vRouter, vEPC, vBNG) gestionadas por **MANO** | [10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md) |
| **Métodos que soportan QoS** | **ATM** (clases de servicio), **MPLS** (bits EXP e ingeniería de tráfico), **802.1p** en Ethernet, **DiffServ** en IP, MAC en RAN y WiFi. Se controla con **latencia, jitter, pérdida y SLA** | [07](07%20-%20Redes%20legacy%20y%20protocolos%20de%20capa%202.md) y [14](14%20-%20MPLS%20y%20VPNs.md) |
| **Clases de IP y cuántas IP usables hay en un /29** | A 0–127, B 128–191, C 192–223, D 224–239 (multicast), E 240–255. **/29 → 2³ − 2 = 6 usables** | [08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md) |
| **FDM vs. WDM** | **FDM** divide en **frecuencias** (radio, coaxial). **WDM** es lo mismo **con colores de luz** en la fibra (SWDM en OM5, DWDM en backbone) | [02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md) y [05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md) |
| **TCP vs. UDP** | TCP: con conexión (*handshake*), confiable, ordenado, control de flujo y congestión; cabecera de **20 bytes** o más. UDP: sin conexión, sin garantías, cabecera de **8 bytes**. Voz, DNS y streaming van por UDP | [11](11%20-%20Datagrama%20IP%2C%20TCP%20y%20UDP.md) |
| **Ethernet 802.3: capa y velocidades** | Capas **1 y 2** (MAC). 10BASE-T → 100BASE-TX → 1000BASE-T → **10GBASE-T** (Cat 6A a 100 m) → 40/100/400/800 G en fibra | [07](07%20-%20Redes%20legacy%20y%20protocolos%20de%20capa%202.md) |
| **Capa 3 de OSI comparada con TCP/IP** | Direccionamiento lógico (IP) y ruteo. Equivale a la capa **Internet** de TCP/IP. IP es **no orientado a conexión y no confiable** | [08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md) |
| **Sobre el TP: el cálculo de ancho de banda por aplicación** | Por cada servicio: **cantidad × consumo unitario × concurrencia** (voz por llamada con el códec, datos por usuario, video por cámara), después se suma, se agrega un **margen de 20 a 25%** y se elige el enlace comercial de arriba | [Parciales anteriores](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo) |
| **LoRa vs. LoRaWAN; 5G vs. LoRaWAN; WiFi HaLow** | LoRa es la **capa física** y LoRaWAN el **protocolo de red**. 5G: velocidad y espectro licenciado. LoRaWAN: pocos datos, kilómetros, años de batería, espectro libre. **HaLow**: WiFi debajo de 1 GHz para sensores | [13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md) y [15](15%20-%20Redes%20WiFi.md) |
| **6G y network slicing** | 6G: nativa en la nube, IA, satélites y M2M masivo. *Slicing*: redes virtuales independientes sobre la misma infraestructura (IoT, video, críticas) | [16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) |

---

## ❌ Errores en las respuestas que circulan

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| Final 01/07/26 (resuelto) y PPT de RAN | QPSK "optimiza la **corrección de errores**" | La modulación **no corrige errores** (eso lo hacen la codificación de canal y RLC). QPSK es **robusta al ruido** |
| Notion, v-RAN | "BNFs" sobre servidores "x86 o Risk" | **VNFs** sobre x86 o **RISC** (ARM) |
| Notion, TCP vs. UDP | Encabezado UDP "de **16 bits**" | La cabecera UDP mide **8 bytes (64 bits)**: 4 campos de 16 bits |
| Notion, virtualización 2.0 | El hipervisor es "la **capa de orquestación**" | El **hipervisor virtualiza** el hardware. La **orquestación** es otra capa, arriba (NFVO, Kubernetes) |
| Notion y apuntes de 1C 2026 (TSB-162-A) | Celdas de "**18,3 m²** (60 pies cuadrados)" | Celdas de **60 × 60 pies = 18,3 m × 18,3 m** |
| Notion, cálculo del TP | 5 cajas × 10 transacciones/min × 5 KB = **2 Mbps**; enlace de 15 Mbps para 15,2 calculados | Da **≈ 33 kbps**. Y el enlace **nunca** puede quedar por debajo de lo calculado. Detalle en [Parciales anteriores](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo) |
| Final 06/07/26 (resuelto), par trenzado | "STP: recubrimiento por par… **FTP: malla general**" | Con la nomenclatura ISO: **F** es *foil* (**lámina**) y **S** es *screen* (**malla**). FTP es **lámina** general; S/FTP es malla general + lámina por par |
| Final 01/07/26 (resuelto), SDH vs. SONET | "Sus velocidades más chicas parten de una base distinta" (sin decir cuál) | Base de SONET: **51,84 Mbps (STS-1)**. **OC-3 = STM-1 = 155,52 Mbps** |

---

<sub>⚙️ Armado con los finales del 01/07/26 y 06/07/26 y la lista "Lo que van a tomar" (recopilación de 1C 2026), el anexo de preguntas de final de la Notion *Apuntes de Redes* y las preguntas tipo final de un repo público de apuntes de 1C 2026, todo en `Material extra/`. Las respuestas son propias y se revisaron contra las PPTs de la cátedra (Volpi / Giorgi / Llasat).</sub>
