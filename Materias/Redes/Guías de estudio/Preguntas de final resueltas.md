# 🎓 Preguntas de final resueltas — Redes

> **Todas las preguntas de final que conseguimos**, agrupadas por tema y con una **respuesta corta y directa**: lo que tenés que poder escribir si te toca. Al lado de cada una dice **cuántas veces salió**. El desarrollo completo está en la guía que se enlaza.
>
> **Fuentes:**
> - **13 fechas de final** de la cátedra Volpi: **1C 2025** (3), **2C 2025** (5, una con dos temas) y **1C 2026** (5). Salen de un repo público de alumnos de la cursada 2C 2026 y de la recopilación de 1C 2026;
> - los parciales y recuperatorios de 2C 2025 a 2C 2026 del mismo repo, porque **los temas del parcial también entran en el final**;
> - el anexo "Preguntas de final" de la Notion *Apuntes de Redes* y la lista "Lo que van a tomar" de 1C 2026.
>
> Las respuestas son propias y se revisaron contra las PPTs. Las que circulan resueltas tienen errores: están en la [tabla del final](#-errores-en-las-respuestas-que-circulan).

**Leyenda:** 🔥 salió en **5 finales o más** · ⭐ en **2 a 4** · 🔹 en **1** · 📝 solo en parciales (pero puede entrar).

---

## 🧭 Cómo es el final y qué estudiar primero

- **Teórico y práctico**, de unas **2 horas**, con **4 a 6 consignas** de desarrollo ("explicar", "comparar", "sintetizar diferencias", "dar un ejemplo"). Casi siempre hay **un ejercicio de Hamming**.
- 🔁 **La cátedra repite finales.** Varias fechas son copias de otras:
  - el del **13/07/26** es **idéntico** al del **29/06/26**, y el del **03/08/26**, casi idéntico al del **06/07/26**;
  - el del **09/12/25** es el mismo que el **2.º recuperatorio de 2C 2025**;
  - los dos temas del **11/02/26** repiten los finales del **14/07/25** y del **04/08/25**.
  - → Si sabés responder **todo este archivo**, tenés cubiertos casi todos los finales que tomaron.
- **Entra todo el programa:** lo del primer parcial más **MPLS, WiFi, RAN, NFV ampliado e IoT**.

### Ranking de temas (en 12 finales distintos)

| Tema | Veces | Qué preguntan | Ir a |
| --- | --- | --- | --- |
| **Hamming** | 🔥 7 | Detectar el bit errado o **codificar** (4 o **5 bits**) | [2](#2-hamming) |
| **Fibra óptica** | 🔥 7 | **OM4 vs. OM5**, monomodo vs. multimodo, OS2 vs. OM3/4 | [3](#3-fibra-óptica) |
| **Modelo OSI vs. TCP/IP** | 🔥 6 | Describir y comparar | [1](#1-modelo-de-capas) |
| **NFV y virtualización** | 🔥 6 | Virtualización 2.0, orquestación, SD-WAN, aplicaciones, edge/fog | [10](#10-nfv-virtualización-y-cloud) |
| **BGP** (y OSPF) | 🔥 5 | Explicar con un **ejemplo**; comparar con OSPF | [8](#8-ip-ruteo-e-internet) |
| **MPLS** | 🔥 5 | Componentes, protocolos, servicios; VPN MPLS vs. VPN IP | [9](#9-mpls-y-vpns) |
| **QoS** | ⭐ 3 | Protocolos que la soportan (voz) | [6](#6-capa-2-legacy-y-qos) |
| **Data center** | ⭐ 3 | Tiers, conectividad y tolerancia a fallas, capas de la arquitectura | [7](#7-data-center) |
| **TDM / ATM / Frame Relay** | ⭐ 3 | Comparaciones | [6](#6-capa-2-legacy-y-qos) |
| **FDM vs. WDM** | ⭐ 2 | Comparar | [5](#5-transmisión-multiplexación-sdh-y-voz) |
| Peering vs. tránsito, VPN IP vs. MPLS, par trenzado, SDH vs. SONET, RAN, WiFi | ⭐ 2 (repetidos) | | [8](#8-ip-ruteo-e-internet), [9](#9-mpls-y-vpns), [4](#4-cobre-y-ethernet), [5](#5-transmisión-multiplexación-sdh-y-voz), [11](#11-wifi-ran-e-iot) |
| Clases IP, Ethernet 802.3, TCP vs. UDP, cloud/edge/fog, el TP | 🔹 1 | | [8](#8-ip-ruteo-e-internet), [4](#4-cobre-y-ethernet), [1](#1-modelo-de-capas), [10](#10-nfv-virtualización-y-cloud), [12](#12-el-tp-cálculo-del-ancho-de-banda) |

<details>
<summary><b>📅 Todos los finales, fecha por fecha</b> (clic para abrir)</summary>

| Fecha | Preguntas |
| --- | --- |
| **03/07/25** | OSI vs. TCP/IP · protocolos de QoS para voz · virtualización 2.0 y NFV · Hamming (detectar el bit errado) |
| **14/07/25** | OSI vs. TCP/IP · monomodo vs. multimodo, OM4 y OM5 · ATM vs. TDM · Hamming |
| **04/08/25** | MPLS, sus protocolos y servicios · conectividad y tolerancia a fallas · BGP con ejemplo · Hamming |
| **09/12/25** | Clases de IP y un /29 · MPLS y servicios · Ethernet 802.3 · BGP vs. OSPF · el cálculo de ancho de banda del TP |
| **16/12/25** | Modelo OSI · virtualización y redes · dos tecnologías con QoS · Hamming · FDM vs. WDM |
| **11/02/26** (tema 1) | OSI vs. TCP/IP · monomodo vs. multimodo, OM4 vs. OM5 · TDM vs. ATM · Hamming |
| **11/02/26** (tema 2) | MPLS y un servicio · data center y Tiers · BGP con ejemplo · Hamming de 1101011 |
| **18/02/26** | OSI vs. TCP/IP · MPLS vs. ATM vs. Frame Relay · métodos de QoS · virtualización 2.0 y NFV · FDM vs. WDM · OM5 |
| **02/03/26** | Capa 3 de OSI vs. TCP/IP · capas de un data center a partir de un dibujo · OM4 vs. OM5 · BGP con ejemplo · TCP vs. UDP |
| **29/06/26** y **13/07/26** | RAN y v-RAN con PSK · WiFi 4, 5 y 6 · OM4 vs. OM5 · orquestación e IaaS · SDH vs. SONET |
| **06/07/26** y **03/08/26** | Peering vs. tránsito IP · VPN IP vs. VPN MPLS · OS2 vs. OM3/OM4 · NFV y SD-WAN · par trenzado, Cat 6 vs. Cat 6A |
| **11/08/26** | NFV y 3 aplicaciones · BGP vs. OSPF con ejemplos · cloud vs. edge vs. fog · Hamming de **5 bits** (00011) · conectividad de fibra y un ejemplo de monomodo |

> La recopilación de 1C 2026 fecha el primer final el **01/07/26**; el repo, el **29/06/26**. Las preguntas son las mismas.

**Parciales de esta cursada (2C 2026)**, por si el final se parece:
- **Parcial:** capa 3 o capa 4 de OSI · TCP/IP · choice de fibra · tipos de data center · Cat 6 vs. 6A · **dimensionar el ancho de banda** de una sede.
- **1.er recuperatorio:** Hamming de **5 bits** (00111) · VPN IP vs. tránsito IP · OM5 vs. OM4 · SDH, sus velocidades y POS.

</details>

---

## 1. Modelo de capas

**OSI: describirlo y compararlo con TCP/IP.** 🔥 *6 finales y casi todos los parciales*
- **OSI** (ISO): modelo **teórico de referencia** de **7 capas**, pensado para estandarizar. **TCP/IP**: el modelo **práctico que usa Internet**, de **4 capas**.

| # | OSI | Qué hace | Unidad | Ejemplos | TCP/IP |
| --- | --- | --- | --- | --- | --- |
| 7 | Aplicación | Servicios para el usuario | Datos | HTTP, DNS, SMTP | **Aplicación** (5 + 6 + 7) |
| 6 | Presentación | Formato, cifrado, compresión | Datos | TLS, JPEG | ↑ |
| 5 | Sesión | Abre, sincroniza y cierra el diálogo | Datos | RPC, SIP | ↑ |
| 4 | Transporte | Extremo a extremo entre procesos | Segmento | TCP, UDP | **Transporte** |
| 3 | Red | IP y ruteo entre redes | Paquete | IP, ICMP, OSPF, BGP | **Internet** |
| 2 | Enlace | MAC, acceso al medio, CRC | Trama | Ethernet, PPP | **Acceso a la red** (1 + 2) |
| 1 | Física | Bits por el medio | Bits | Cobre, fibra, radio | ↑ |

- En los dos hay **encapsulamiento**: al bajar, cada capa agrega su cabecera; al subir, la saca.
- → [Guía 03](03%20-%20Redes%20de%20datos%20y%20modelo%20de%20capas%20%28OSI%29.md)

**Explicar la capa 3 de OSI (y sus protocolos) y compararla con TCP/IP.** 🔹 *02/03/26 y parcial 2C 2026*
- Da **conectividad y selección de ruta** entre redes distintas: **direccionamiento lógico** (IP de origen y destino, que no cambian en el camino), **ruteo** (tabla de ruteo, estático o dinámico) y **encapsulamiento** en paquetes (con fragmentación si hace falta).
- IP es **no orientado a conexión y no confiable** (*best effort*). Equipo: **router**.
- Protocolos: **IPv4/IPv6**, **ICMP** (ping), **OSPF** (dentro del AS) y **BGP** (entre AS).
- En TCP/IP es la capa **Internet**.

**TCP vs. UDP.** 🔹 *02/03/26*

| | **TCP** | **UDP** |
| --- | --- | --- |
| Conexión | Sí (*handshake* de 3 pasos) | No |
| Confiable | Sí: ACK, retransmisión, orden | No |
| Control de flujo y congestión | Sí | No |
| Cabecera | **20 bytes** o más | **8 bytes** |
| Uso | Web, correo, SSH | Voz, video en vivo, DNS, juegos |

- Los dos multiplexan por **puertos** (socket = IP + puerto). → [Guía 11](11%20-%20Datagrama%20IP%2C%20TCP%20y%20UDP.md)

---

## 2. Hamming

🔥 *7 finales y casi todos los parciales. Te dan una palabra recibida (¿hubo error?, ¿en qué bit?) o datos para codificar.*

**El método, para escribir siempre** (es la "explicación" que piden):
1. **Para qué:** **detecta y corrige** el error de **un bit** sin retransmitir. Para corregir n bits hace falta distancia **d = 2n + 1**; Hamming logra **d = 3**.
2. **Cuántos bits de redundancia (K):** el menor K con **2^K ≥ M + K + 1** (M = bits de datos).
   - M = 4 → **K = 3** (8 ≥ 8) → palabra de **7 bits**.
   - M = 5 → **K = 4** (16 ≥ 10; con K = 3 no alcanza, porque 8 < 9) → palabra de **9 bits**.
3. **Dónde van:** en las posiciones **potencia de 2** (1, 2, 4, 8). Los datos, en el resto, **en orden**:
   - 7 bits: `K1 K2 M3 K4 M5 M6 M7`;
   - 9 bits: `K1 K2 M3 K4 M5 M6 M7 K8 M9`.
4. **Cuánto vale cada K:** el XOR de los datos cuya posición lo "contiene" (3 = 1 + 2, 5 = 1 + 4, 6 = 2 + 4, 7 = 1 + 2 + 4, 9 = 1 + 8):
   - **K1 = M3 ⊕ M5 ⊕ M7 (⊕ M9)**
   - **K2 = M3 ⊕ M6 ⊕ M7**
   - **K4 = M5 ⊕ M6 ⊕ M7**
   - **K8 = M9**
5. **En el receptor:** P1 = K1 ⊕ M3 ⊕ M5 ⊕ M7, P2 = K2 ⊕ M3 ⊕ M6 ⊕ M7, P4 = K4 ⊕ M5 ⊕ M6 ⊕ M7. Si todo da 0, no hubo error. Si no, **(P4 P2 P1) en binario es la posición del bit errado**: se invierte.

**Todos los ejercicios que tomaron, resueltos:**

| Consigna | Cuenta | Respuesta |
| --- | --- | --- |
| **Recibido 1101011**, ¿hay error? *(final 11/02/26, parciales)* | P1 = 1⊕0⊕0⊕1 = 0 · P2 = 1⊕0⊕1⊕1 = 1 · P4 = 1⊕0⊕1⊕1 = 1 | (110) = **6** → error en **M6**. Se envió **1101001** (datos 0001) |
| **Recibido 1101010**, ¿hay error? *(parcial 1C 2026)* | P1 = 1⊕0⊕0⊕0 = 1 · P2 = 1⊕0⊕1⊕0 = 0 · P4 = 1⊕0⊕1⊕0 = 0 | (001) = **1** → error en **K1**, un bit de redundancia: los **datos llegaron bien** (0010). Corregida: **0101010** |
| **Codificar 0001** | K1 = 0⊕0⊕1 = 1 · K2 = 0⊕0⊕1 = 1 · K4 = 0⊕0⊕1 = 1 | **1101001** |
| **Codificar 0011** | K1 = 0⊕0⊕1 = 1 · K2 = 0⊕1⊕1 = 0 · K4 = 0⊕1⊕1 = 0 | **1000011** |
| **Codificar 0111** | K1 = 0⊕1⊕1 = 0 · K2 = 0⊕1⊕1 = 0 · K4 = 1⊕1⊕1 = 1 | **0001111** |
| **Codificar 1011** (el de la guía) | K1 = 1⊕0⊕1 = 0 · K2 = 1⊕1⊕1 = 1 · K4 = 0⊕1⊕1 = 0 | **0110011** |
| **Codificar 00011 (5 bits)** *(final 11/08/26)* | K = 4. M3 = 0, M5 = 0, M6 = 0, M7 = 1, M9 = 1 → K1 = 0⊕0⊕1⊕1 = 0 · K2 = 0⊕0⊕1 = 1 · K4 = 0⊕0⊕1 = 1 · K8 = 1 | **010100111** (9 bits) |
| **Codificar 00111 (5 bits)** *(1.er recu 2C 2026)* | K = 4. M3 = 0, M5 = 0, M6 = 1, M7 = 1, M9 = 1 → K1 = 0⊕0⊕1⊕1 = 0 · K2 = 0⊕1⊕1 = 0 · K4 = 0⊕1⊕1 = 0 · K8 = 1 | **000001111** (9 bits) |

> ✅ **Cómo justificar:** escribí la fórmula de K, la tabla de posiciones y cada XOR. Al final, **verificá** que P1, P2 y P4 den 0 sobre tu palabra: si dan 0, está bien.
> ⚠️ Usá la convención de la cátedra (datos en orden en M3, M5, M6, M7…). Con otra convención el resultado cambia, aunque el método sea válido.

→ [Guía 02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md)

---

## 3. Fibra óptica

**OM4 vs. OM5.** 🔥 *5 finales (14/07/25, 11/02/26, 18/02/26, 02/03/26, 29/06/26) y 2 parciales*
- Las dos son **multimodo**, de núcleo **50 µm**, con el **mismo ancho de banda modal a 850 nm** (4700 MHz·km). Físicamente son iguales.
- **OM4:** optimizada para **una sola longitud de onda** (850 nm). Para más capacidad hay que sumar **fibras en paralelo**.
- **OM5** (*wideband*): soporta **SWDM**, es decir, **4 longitudes de onda (850–940 nm) por el mismo hilo**. Multiplica la capacidad **sin más fibras**, llega un poco más lejos (100G-SWDM4: **150 m** contra 100 m) y escala a 400G/800G.
- **Conclusión:** en un data center nuevo, si la diferencia de costo es chica, conviene OM5.

**Monomodo vs. multimodo: diferencias, usos y aplicaciones.** ⭐ *14/07/25, 11/02/26*

| | **Monomodo (OS1/OS2)** | **Multimodo (OM1 a OM5)** |
| --- | --- | --- |
| Núcleo | **~9 µm**: un solo haz | **50 µm** (62,5 en OM1): muchos modos |
| Problema | — | **Dispersión modal**: los modos llegan desfasados |
| Luz | Láser, 1310/1550 nm | VCSEL/LED, 850 nm |
| Distancia | **Kilómetros** (LR 10 km, ER/ZR 40 km o más) | **Cientos de metros** (70 a 440 m según velocidad y OM) |
| Costo | Fibra barata, **ópticas caras** | **Ópticas baratas** |
| Uso | WAN, backbone, entre edificios y sedes, FTTH | **Dentro del data center** y del edificio |
| Color del conector | Azul (verde si es APC) | Beige o aqua |

**OS2 vs. OM3/OM4.** ⭐ *06/07/26 y 03/08/26* → es la misma tabla: OS2 es **monomodo** (kilómetros); OM3/OM4, **multimodo** (cientos de metros). La OM4 tiene más ancho de banda modal que la OM3 (**4700 contra 2000 MHz·km**), así que llega más lejos a la misma velocidad.

**Tipos de conectividad de fibra, usos y ancho de banda. Un ejemplo de monomodo.** 🔹 *11/08/26*
- **Tipos de fibra:** OM1/OM2 (legado, hasta 1–10G), **OM3/OM4** (10–100G dentro del DC), **OM5** (SWDM, 100–400G), **OS2** (monomodo: decenas de Gbps a kilómetros, y más con WDM).
- **Conectores:** **LC** (chico, alta densidad en racks), **SC** (push-pull), **ST** (bayoneta), **FC** (rosca, vibración) y **MPO** (12–24 fibras para 40/100/400G).
- **Pulido de la férula:** PC, UPC y **APC** (8°, verde, la menor reflexión: video y redes críticas).
- **Ejemplo de monomodo:** unir **dos sedes a 8–12 km**, el backbone de un operador o FTTH. Con multimodo no se llega por la dispersión modal.

**Unir dos sedes a 8 o 12 km: ¿qué fibra?** 📝 → **Monomodo OS2** con ópticas **LR** (hasta 10 km) o **ER** (40 km). Multimodo no llega a 1 km.

→ [Guía 05](05%20-%20Infraestructura%20de%20redes%20-%20Fibra%20%C3%B3ptica.md)

---

## 4. Cobre y Ethernet

**Tipos de par trenzado y diferencias entre Cat 6 y Cat 6A.** ⭐ *06/07/26 y 03/08/26, y parciales*
- **Tipos** (formato XX/YTP: antes de la barra, el blindaje **general**; después, el **de cada par**. **F** = lámina, **S** = malla):
  - **U/UTP:** sin blindaje. Oficinas.
  - **F/UTP:** lámina general. Ruido externo moderado.
  - **U/FTP:** lámina por par. Menos diafonía entre pares.
  - **S/FTP:** malla general + lámina por par. Máxima protección: industria, DC.
  - Los blindados necesitan **puesta a tierra**.
- **Cat 6:** **250 MHz**. 1 Gbps a 100 m; **10 Gbps solo hasta ~55 m**.
- **Cat 6A:** **500 MHz**. **10 Gbps a 100 m**, mejor contra la diafonía entre cables vecinos (*alien crosstalk*). Más grueso y caro. **Es lo recomendado en obra nueva** y para APs WiFi 6/7.

**Cobre: características, categorías y PoE.** 📝
- Canal de **100 m** (90 m horizontales + cordones). Categorías: 5e (100 MHz, 1G) → 6 → 6A → 8 (2000 MHz, 40G a 30 m).
- **PoE:** energía y datos por el mismo cable. **15 W** (802.3af) · **30 W** (802.3at, PoE+) · **60 W** (802.3bt Type 3) · **90 W** (Type 4). Alimenta APs, cámaras y teléfonos IP sin enchufe.

**Distancias extendidas en cobre y PoE.** 📝 → Hay soluciones que estiran el cobre **hasta ~250 m**, a cambio de velocidad (≈ 1 Gbps a 150 m, 100 Mbps a 200 m, 10 Mbps a 250 m). **Mantienen PoE**, así que sirven para cámaras lejanas sin pasar a fibra.

**Ethernet 802.3: capa y velocidades.** 🔹 *09/12/25*
- Estándar IEEE de **LAN**. Trabaja en las **capas 1 y 2** (subcapa MAC: direcciones de 48 bits, tramas de 64 a 1518 bytes, CRC).
- Velocidades: **10 Mbps** (10BASE-T) → **100 Mbps** (Fast Ethernet) → **1 Gbps** → **10 Gbps** (10GBASE-T, Cat 6A) → **40/100/400/800 Gbps** en fibra, en el data center.

→ [Guía 04](04%20-%20Infraestructura%20de%20redes%20-%20Tecnolog%C3%ADas%20de%20cobre.md)

---

## 5. Transmisión: multiplexación, SDH y voz

**FDM vs. WDM.** ⭐ *16/12/25 y 18/02/26*
- **FDM:** reparte el **espectro de frecuencias** de una señal eléctrica o de radio. Cada canal tiene su banda, todos transmiten **a la vez**, separados por **bandas de guarda**. Ejemplo: la radio FM.
- **WDM:** es **la misma idea en la fibra**: cada canal viaja en una **longitud de onda (color) distinta** por el mismo hilo. Variantes: **CWDM** (pocas, separadas), **DWDM** (muchas, muy juntas: backbone) y **SWDM** (4 en la OM5).
- **TDM**, para completar: reparte el **tiempo**: cada canal usa todo el ancho de banda en su ranura (E1).

**SDH vs. SONET.** ⭐ *29/06/26 y 13/07/26*
- Las dos son **jerarquías digitales sincrónicas** de **capa 1** para transportar mucho tráfico **sobre fibra**. Son **equivalentes**: cambian el origen y los nombres.
- **SDH:** europea e internacional (la de Argentina). Base **STM-1 = 155,52 Mbps**, escala × 4: **STM-4 = 622 Mbps**, **STM-16 = 2,5 Gbps**, **STM-64 = 10 Gbps**, STM-256 = 40 Gbps.
- **SONET:** norteamericana. Niveles **OC**; base **OC-1 = 51,84 Mbps**; **OC-3 = STM-1**.
- En el acceso, SDH lleva **E1** (2,048 Mbps, 32 canales) y SONET lleva **T1** (1,544 Mbps, 24 canales).

**SDH, sus velocidades y POS (Packet over SONET/SDH).** 📝 *1.er recu 2C 2026 y parciales*
- SDH, con las velocidades de arriba. Los datos van en **contenedores** con cabeceras de control y se multiplexan **byte a byte**. Se usa en **anillos de fibra** de operadores.
- **POS:** manda **paquetes IP directo sobre tramas SDH/SONET** (encapsulados con PPP/HDLC), **sin pasar por celdas ATM** y su overhead. Ejemplo: un router con interfaz STM-1 POS conectado al anillo del operador.

**¿Cómo se digitaliza la voz?** 📝 *parcial 1C 2026*
1. **Muestreo:** por **Nyquist**, al doble de la frecuencia máxima. La voz llega a ~4 kHz → **8000 muestras/s**.
2. **Cuantización:** cada muestra se aproxima a uno de **256 niveles**.
3. **Codificación:** **8 bits** por muestra → 8000 × 8 = **64 kbps** por canal (PCM, G.711).
4. **Multiplexación TDM:** 32 canales de 64 kbps forman un **E1 de 2,048 Mbps**.

→ [Guía 02](02%20-%20Conceptos%20de%20la%20transmisi%C3%B3n%20de%20datos.md)

---

## 6. Capa 2 legacy y QoS

**Protocolos (o métodos) que soportan QoS para voz. / Dos tecnologías con QoS y sus diferencias.** ⭐ *03/07/25, 16/12/25, 18/02/26*
- **Por qué:** la voz es **tiempo real**: necesita **baja latencia, bajo jitter y poca pérdida**. IP sola es *best effort* y no lo garantiza.
- **ATM:** categorías de servicio por circuito. **CBR** (constante: **voz**), VBR, ABR y UBR. La **celda fija** de 53 bytes da un retardo predecible.
- **Frame Relay:** una tasa comprometida (**CIR**) por contrato en cada PVC.
- **MPLS:** **3 bits EXP/TC** en la etiqueta (8 clases) + **ingeniería de tráfico** y un **SLA** del operador.
- **IP y Ethernet:** se **marca** la prioridad con **DSCP** (DiffServ, en la cabecera IP) y **802.1p** (en la etiqueta VLAN). Cada equipo tiene que respetarla.
- **Diferencia clave (ATM vs. MPLS):** ATM garantiza **por circuito** con celdas fijas (legado). MPLS garantiza **por clase** sobre paquetes IP, escala mejor y es lo que usan hoy los operadores.

**ATM vs. TDM.** ⭐ *14/07/25, 11/02/26*
- **TDM:** **ranuras fijas** por canal. Si un canal no tiene datos, su ranura **se desperdicia**. Simple y predecible (E1).
- **ATM:** **celdas de 53 bytes** (48 de datos + 5 de cabecera) que se mandan **según la demanda**, sobre circuitos virtuales, con **categorías de QoS**. Aprovecha mejor el enlace sin perder garantías.

**Comparar MPLS, ATM y Frame Relay.** 🔹 *18/02/26*

| | **Frame Relay** | **ATM** | **MPLS** |
| --- | --- | --- | --- |
| Unidad | Tramas **variables** | **Celdas fijas de 53 B** | **Etiqueta** sobre paquetes IP |
| Capa | 2 | 2 | **2,5** |
| Circuitos | PVC | PVC/SVC | LSP |
| QoS | CIR por contrato | **Nativa** (CBR, VBR, ABR, UBR) | Bits EXP + ingeniería de tráfico |
| Velocidad típica | Hasta ~2 Mbps | 155/622 Mbps sobre SDH | Hasta cientos de Gbps |
| Hoy | Reemplazado | Legado, como acceso | **Estándar de los operadores** |

**ATM: qué es, ventajas y servicios.** 📝 → Legacy de capa 2, **orientado a conexión**, celdas fijas de 53 bytes. Fue **pionero en QoS**: voz, video y datos en la misma red. Servicios: **CBR** (voz y video en tiempo real), **VBR** (video comprimido), **ABR** (datos con un mínimo), **UBR** (mail, backups).

**Redes Metro Ethernet.** 📝 → Ethernet estirado a una **ciudad** (MAN), de capa 2. Es **multiservicio** (datos, voz y video), cuida el **jitter**, combina **cobre en el acceso y fibra en el transporte**, y es el **acceso típico a la red MPLS** del operador para armar VPNs entre sucursales.

→ [Guía 07](07%20-%20Redes%20legacy%20y%20protocolos%20de%20capa%202.md)

---

## 7. Data center

**Conectividad y tolerancia a fallas. / Data center y sus Tiers.** ⭐ *04/08/25, 11/02/26, y casi todos los parciales*
- **Data center:** el edificio que **aloja servidores, almacenamiento y red** para correr aplicaciones y guardar datos, con energía, refrigeración y seguridad 24/7.
- **Conectividad:** la norma **TIA-942** ordena el recorrido: cámara 0 → acometida → **ER** (sala de entrada) → **MDA** → IDA → ZDA → **EDA** (servidores). La tolerancia a fallas viene de **dos acometidas (A y B)**, de **dos proveedores**, por **caminos distintos**.
- **Tiers** (Uptime Institute):

| Tier | Nombre | Qué tiene | ¿Una falla corta el servicio? |
| --- | --- | --- | --- |
| **I** | Básico | Sin redundancia | Sí, y el mantenimiento obliga a parar |
| **II** | Componentes redundantes | UPS y generador **N+1**, una sola vía | Sí, si falla la vía de distribución |
| **III** | **Mantenimiento simultáneo** | N+1 y **dos vías** (activa + alterna), 72 h de combustible, 2 proveedores | **Se mantiene sin parar**, pero una falla de equipo puede cortar |
| **IV** | **Tolerante a fallas** | **Todo duplicado y activo-activo** | **No** |

- **Ejemplo:** un banco necesita **Tier III** como mínimo. En Argentina, el Tier IV es casi imposible porque hay **un solo proveedor eléctrico** por zona.

**Capas de la arquitectura de un data center (a partir de un dibujo).** 🔹 *02/03/26*
- **Tradicional, en 3 capas:** **núcleo (core)** → **agregación o distribución** → **acceso** (los switches donde se conectan los servidores). Sirve para tráfico **norte-sur**.
- **Spine-leaf:** cada **leaf** (switch **ToR**, arriba del rack) se conecta a **todos los spines**. Cualquier servidor queda a 2 saltos de otro: **baja latencia** para el tráfico **este-oeste** (virtualización).

**Tipos de data center.** 📝 → **Enterprise** (propio: un banco), **cloud/hiperescala** (AWS, Google), **colocation/telco** (alquila espacio: ARSAT, Telecom) y **edge** (chico, cerca del usuario).

→ [Guía 06](06%20-%20Redes%20en%20el%20centro%20de%20datos.md)

---

## 8. IP, ruteo e Internet

**Explicar BGP y dar un ejemplo.** 🔥 *04/08/25, 11/02/26, 02/03/26 (+ 2 con OSPF)*
- **BGP** es el protocolo que une **sistemas autónomos (AS)**: es el que hace funcionar **Internet**. Es **EGP**, de **vector de rutas** (elige por la lista de AS que atraviesa y por **políticas**, no por velocidad). Corre sobre **TCP 179**.
- **eBGP** entre AS distintos; **iBGP** dentro del mismo AS.
- **Ejemplo:** una empresa con su AS contrata **dos ISP** (*multihoming*) y anuncia su bloque de IPs por **eBGP** a los dos. Si se cae uno, el tráfico entra por el otro. Otro ejemplo de la cátedra: **Telecentro (AS27747)** hace **peering BGP** con otros AS para no pagar tránsito.

**BGP vs. OSPF, con un ejemplo de cada uno.** ⭐ *09/12/25, 11/08/26*

| | **OSPF** | **BGP** |
| --- | --- | --- |
| Tipo | **IGP**: **dentro** de un AS | **EGP**: **entre** AS |
| Algoritmo | **Estado de enlace** (Dijkstra) | **Vector de rutas** (camino de AS) |
| Elige por | **Costo** (según el ancho de banda) | **Políticas** (acuerdos comerciales) |
| Escala | Una organización (áreas, área 0) | Todo Internet |
| Ejemplo | La red interna de una empresa: casa central y sucursales | El ISP intercambiando rutas con otros ISP y con sus clientes |

- Se usan **juntos**: OSPF adentro, BGP hacia afuera.

**Tránsito IP vs. peering.** ⭐ *06/07/26 y 03/08/26*
- **Peering:** dos redes intercambian tráfico **directamente y sin pagar**, en general en un **IXP**. Solo se pasan **sus propias rutas** (y las de sus clientes). Baja la latencia y el costo.
- **Tránsito IP:** le **pagás** a un carrier más grande. Anunciás tu bloque por **BGP** y te da **las rutas de todo Internet**.
- **Manejo de tráfico por Internet:** la combinación de las dos. Lo que se puede, por peering (barato y cerca); el resto, por tránsito.

**VPN IP vs. tránsito IP** (los dos servicios de capa 3). ⭐ *1.er recu 2C 2026 y 1.er recu 2C 2025*
- **VPN IP:** una **red privada** entre las **sucursales** de una empresa sobre la red de un proveedor o de Internet, con túneles (IPsec) o aislada (MPLS). Usa **direcciones privadas** y **no da salida a Internet**.
- **Tránsito IP:** **salida a toda Internet**, con IPs **públicas** y rutas por BGP.

**Clases de IP y cuántas IP usables tiene un /29.** 🔹 *09/12/25*
- **A** 0–127 (/8) · **B** 128–191 (/16) · **C** 192–223 (/24) · **D** 224–239 (multicast) · **E** 240–255 (experimental).
- **/29** → quedan 3 bits de host → 2³ = 8 direcciones − red − broadcast = **6 usables**.

**IP y su uso más allá de Internet.** 📝 → IP es el protocolo **universal de convergencia**: además de Internet, lleva la **telefonía (VoIP)**, la **TV (IPTV)**, las **redes corporativas** (VPN), el **core de las redes móviles** (4G/5G son *all-IP*), las **redes industriales e IoT** y las cámaras de seguridad.

→ [Guía 08](08%20-%20Protocolo%20de%20capa%203%20-%20Internet%20Protocol%20%28IP%29.md) y [Guía 09](09%20-%20Enrutamiento%20est%C3%A1tico%20y%20din%C3%A1mico%20%28BGP%20y%20OSPF%29.md)

---

## 9. MPLS y VPNs

**MPLS: funcionamiento, componentes, protocolos y servicios.** 🔥 *04/08/25, 09/12/25, 11/02/26 (+ 18/02/26 comparado)*
- **Qué es:** al entrar a la red del proveedor, el paquete IP recibe una **etiqueta** corta. Adentro se reenvía **mirando solo la etiqueta**: es de **capa 2,5** (la etiqueta va **entre** la cabecera de capa 2 y la de capa 3).
- **Componentes y recorrido:** **CE** (router del cliente) → **PE/LER** de entrada (clasifica el paquete en una **FEC** y le **pone** la etiqueta: *push*) → **P/LSR** del núcleo (la **cambian**: *swap*) → el penúltimo la **saca** (*pop*, **PHP**) → **PE** de salida → **CE**. El camino armado es el **LSP**.
- **Protocolos:** **LDP** (distribuye las etiquetas), **RSVP-TE** (ingeniería de tráfico), **MP-BGP** (rutas de las VPN) y un IGP (**OSPF**) adentro.
- **Etiqueta de 32 bits:** valor (20), **EXP/TC** (3, la QoS), S (1, fin de la pila) y TTL (8).
- **Servicios:** **VPN corporativas** entre sucursales (L2VPN y L3VPN con **VRF**), **QoS** para voz y video, **ingeniería de tráfico** y backbone de operadores. Ejemplo: un banco con 50 sucursales unidas a su data center por una L3VPN MPLS.

**VPN IP vs. VPN MPLS** (características, seguridad, jitter y latencia). ⭐ *06/07/26 y 03/08/26*

| | **VPN IP (IPsec sobre Internet)** | **VPN MPLS** |
| --- | --- | --- |
| Dónde va | Por **Internet** | Dentro de la red **del proveedor** |
| Seguridad | **Cifrado** (IPsec) | **No cifra**: aísla por **separación lógica** (VRF y etiquetas) |
| Latencia y jitter | **Variables**, sin garantía (*best effort*) | **Bajos y garantizados** (QoS con EXP) |
| SLA | No | **Sí**, contractual, con recuperación < 50 ms |
| Costo | **Barata**, se despliega rápido | Más cara |
| Uso | Respaldo, sedes chicas, teletrabajo | Tráfico crítico: voz, video, SCADA |

→ [Guía 14](14%20-%20MPLS%20y%20VPNs.md)

---

## 10. NFV, virtualización y cloud

**Virtualización 2.0 y cómo se aplica en NFV. / Virtualización y cómo afecta a las redes.** ⭐ *03/07/25, 16/12/25, 18/02/26 y parciales*
- **Virtualización 1.0:** un **hipervisor** sobre servidores x86 corre varias **VMs**. Demuestra que **el software se puede separar del hardware**.
- **Virtualización 2.0:** esa separación pasa a la **red**: nubes, contenedores y microservicios, y las **funciones de red** dejan de ser cajas.
- **NFV** lo aplica: router, firewall, balanceador, EPC o BNG pasan a ser **software (VNF) sobre servidores COTS**, gestionados por **MANO** (NFVO, VNFM y VIM).
- **Efecto en las redes:** menos CAPEX, se crea un servicio **en minutos y no en semanas**, escala con la demanda y se automatiza. La red pasa a ser una **plataforma de servicios**.

**Los 4 pilares del factor tecnológico.** 📝 → **1. Redes escalables** (más capacidad para más dispositivos) · **2. Convergencia** (soluciones completas en todas las capas) · **3. Seguridad de la información** (autenticación, políticas, cifrado) · **4. Disponibilidad** (resiliencia, **más de 99,99 %**).

**Orquestación e IaaS.** ⭐ *29/06/26 y 13/07/26*
- **Orquestación:** **automatizar** el despliegue, el escalado, la conexión y la recuperación de las cargas (VMs, contenedores, VNF). En NFV la hace el **NFVO**, dentro de MANO. Herramientas: Kubernetes, OpenStack Heat, Ansible.
- **IaaS:** recibir **cómputo, almacenamiento y red como servicio**, bajo demanda, sin comprar hardware: se pasa de **CAPEX a OPEX**. **OpenStack** es IaaS y en NFV hace de **VIM**.

**NFV y su relación con SD-WAN.** ⭐ *06/07/26 y 03/08/26*
- **SD-WAN** es una **aplicación directa de NFV y SDN**:
  - las funciones del borde de la sucursal (router, firewall, VPN) son **software** (NFV);
  - un **controlador central** define políticas y elige, **por aplicación**, el mejor enlace entre **MPLS, Internet y 4G/5G** (SDN).
- Resultado: costo bajo, alta rápida de sucursales, cifrado integrado y conmutación automática si cae un enlace.

**NFV: tres aplicaciones prácticas actuales.** 🔹 *11/08/26*
1. **vCPE / SD-WAN** en sucursales: el router y el firewall de cada sede, como software.
2. **Core móvil virtualizado (vEPC, 5G core)** y **v-RAN**: el operador corre su red celular en servidores.
3. **Seguridad y servicios en el data center:** **vFirewall**, vIDS/vIPS y **balanceadores** que escalan según la carga.
- (También: **vBNG** para el acceso de banda ancha y **cachés de CDN**).

**Cloud vs. edge, y cómo se aplicaría el fog computing.** 🔹 *11/08/26*

| | **Cloud** | **Fog** | **Edge** |
| --- | --- | --- | --- |
| Dónde | Grandes data centers centrales | Capa **intermedia**: gateways, sitios regionales (MEC) | **En el dispositivo o al lado** |
| Latencia | Alta (decenas de ms o más) | Media | **Mínima** (ms) |
| Para qué | Almacenamiento masivo, analítica, **IA**, orquestación | **Juntar y filtrar** datos de muchos sensores antes de subirlos | Lo **crítico en tiempo real** |

- **Ejemplo de fog:** en una **fábrica**, un gateway junta los datos de cientos de sensores, **dispara alarmas en el momento** y sube a la nube solo resúmenes. Ahorra ancho de banda y **sigue funcionando si se corta Internet**. También: semáforos de una ciudad inteligente o el análisis de cámaras de un comercio.

**NFV y edge computing.** 📝 → Con NFV, las funciones de red (vRouter, vFirewall, v-RAN, gateways IoT) **se pueden ejecutar en el borde (MEC)**, cerca del usuario. Así se logra la **baja latencia** de 5G, IoT industrial y video.

→ [Guía 10](10%20-%20NFV%20-%20Virtualizaci%C3%B3n%20de%20funciones%20de%20red.md)

---

## 11. WiFi, RAN e IoT

**Explicar RAN y v-RAN, con PSK.** ⭐ *29/06/26 y 13/07/26*
- **RAN:** la red de acceso por radio que une el celular (**UE**) con el **core** del operador. Antena + **RRU** (analógico ↔ digital) + **BBU** (procesa la banda base), unidas por **fronthaul**. Gestiona recursos de radio, interferencia, *handover* y QoS.
- **PSK:** la modulación de la **capa física**. La portadora **cambia de fase**: **QPSK** usa 4 fases, o sea, **2 bits por símbolo**. Es **robusta al ruido**. La hace la **BBU**.
- **v-RAN:** las funciones de la BBU (la PSK incluida) pasan a **software sobre servidores COTS**, partidas en **vDU** (cerca de la antena) y **vCU** (centralizada). Es **NFV aplicado a la RAN**: escala con la demanda y habilita 5G y el *slicing*.

**Evolución de WiFi y comparación de WiFi 4, 5 y 6.** ⭐ *29/06/26 y 13/07/26*
- Estándar **IEEE 802.11**: 802.11b (11 Mbps) → a/g (54 Mbps) → **WiFi 4** → **WiFi 5** → **WiFi 6** → 6E (6 GHz) → WiFi 7 (320 MHz, 4096-QAM, MLO).

| | **WiFi 4 (802.11n, 2009)** | **WiFi 5 (802.11ac, 2014)** | **WiFi 6 (802.11ax, 2019)** |
| --- | --- | --- | --- |
| Bandas | **2,4 y 5 GHz** (la primera *dual band*) | **Solo 5 GHz** | 2,4 y 5 GHz |
| Máximo | 600 Mbps | ~6,9 Gbps | 9,6 Gbps |
| Novedad | **MIMO** | **MU-MIMO de bajada** y beamforming | **OFDMA**, MU-MIMO de subida y bajada, 1024-QAM |
| Foco | Velocidad | Más velocidad | **Eficiencia con muchos dispositivos** |

**Protocolos de la RAN según OSI.** (lista) → Capa 3: **RRC** (conexión y señalización). Capa 2: **PDCP** (compresión y cifrado), **RLC** (segmentación y retransmisión), **MAC** (recursos y QoS). Capa 1: la interfaz aérea (modulación).

**Mejor diseño WiFi para n usuarios.** (lista) → **Primero capacidad, después cobertura**: celdas TSB-162-A de 18,3 m × 18,3 m, APs según la ocupación (1 cada 25 personas hasta 125), **2 cables Cat 6A** por AP por caminos distintos, APs WiFi 6/7 y un *site survey*.

**LoRa vs. LoRaWAN; 5G vs. LoRaWAN; HaLow.** (lista) → **LoRa** es la **capa física**; **LoRaWAN**, el **protocolo de red**. 5G: velocidad y espectro licenciado. LoRaWAN: pocos datos, kilómetros, años de batería, espectro libre. **HaLow**: WiFi por debajo de 1 GHz para sensores.

**6G y network slicing.** (lista) → **Slicing:** redes virtuales independientes sobre la misma infraestructura física, cada una con su QoS (IoT masivo, video, servicios críticos). **6G:** nativa en la nube, con IA, satélites y M2M masivo.

→ [Guía 15](15%20-%20Redes%20WiFi.md), [Guía 16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md) y [Guía 13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md)

---

## 12. El TP: cálculo del ancho de banda

**Describí en detalle el cálculo de ancho de banda que hiciste para cada aplicación.** 🔹 *09/12/25 (y el 2.º parcial de 2C 2026 es un mini dimensionamiento)*
1. **Listar los servicios:** datos y navegación, aplicaciones de la empresa, telefonía IP, videoconferencia, cámaras, backups.
2. Por cada uno: **cantidad × consumo unitario × simultaneidad**, con los supuestos escritos. Referencias: datos **0,5–1 Mbps** por usuario activo, voz G.711 **~87 kbps** por llamada, video HD **1,5–3 Mbps**, cámara 1080p **2–4 Mbps**.
3. **Sumar**, agregar un **margen del 20–30 %** y **redondear para arriba** al enlace comercial (nunca para abajo).
4. Si es la **sede central**, sumarle el tráfico de las sucursales que pasan por ella.
5. Cerrar con la tecnología: **MPLS con QoS** (voz y video primero), **Internet como respaldo** y enlace **simétrico**.

→ Ejemplo resuelto en [Parciales anteriores](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo) y en el [Resumen para el segundo parcial](Resumen%20para%20el%20segundo%20parcial.md).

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
| Apuntes y respuestas que dicen que MPLS "lleva el tráfico **encriptado**" | MPLS cifra | MPLS **no cifra**: separa el tráfico de cada cliente con etiquetas y VRF. Si hace falta cifrado, se suma **IPsec** |
| Docx de modelos de parcial, Hamming | "1011 → 1010011" | Con la convención de la cátedra, **0110011** |

---

<sub>⚙️ Armado con 13 fechas de final de 1C 2025 a 1C 2026 y los parciales de 2C 2025 a 2C 2026 (un repo público de alumnos de la cursada 2C 2026 y la recopilación de 1C 2026), el anexo de preguntas de final de la Notion *Apuntes de Redes* y la lista "Lo que van a tomar". Las consignas se resumieron; las respuestas son propias y se revisaron contra las PPTs de la cátedra (Volpi / Giorgi / Llasat).</sub>
