# 15 · Redes WiFi (IEEE 802.11)

> 🧩 **Guía de estudio para llegar a la clase con el tema masticado.**
> Basada en la PPT de la clase **#14** de la cursada 2026 (*Infraestructura de Redes WIFI*), guardada como `15` en la carpeta de PPTs. Casi todas las comparativas son infografías: se leyeron como imagen.
> Suma la lámina de diseño **TIA TSB-162-A** de la versión 1C 2026 de la misma PPT, que la de 2026 ya no trae pero **se tomó en preguntas de final**.
> Es tema **posterior al primer parcial**: entra en el **final** (en el del 01/07/26 se pidió la evolución y la comparación de WiFi 4, 5 y 6).

---

## 🎯 En una frase

**WiFi** es la red local **inalámbrica** del estándar **IEEE 802.11**: conecta dispositivos a un **punto de acceso (AP)** usando **ondas de radio** en las bandas de **2,4, 5 y 6 GHz**. Cada generación (WiFi 4, 5, 6, 6E y 7) suma **velocidad**, pero sobre todo **capacidad para muchos dispositivos a la vez**. Por eso una red WiFi se **diseña primero por capacidad** (cuántos usuarios concurrentes) y **después por cobertura**.

---

## 🧭 ¿Por qué importa / dónde encaja?

- **Es la capa 1 y 2 inalámbrica** del modelo OSI (guía 03): el equivalente sin cable de Ethernet 802.3 (guía 07).
- **Depende del cableado (guía 04):** cada AP se alimenta y se conecta con **cobre Cat 6A** y **PoE+**. Un AP WiFi 6/7 puede superar 1 Gbps, así que el cable no puede ser el cuello de botella.
- **Reusa conceptos de transmisión (guía 02):** modulación (**QAM**), multiplexación (**OFDMA** es FDM aplicado a usuarios) y relación señal/ruido.
- **Conecta con IoT (guía 13):** WiFi HaLow compite con LoRaWAN para sensores a batería.
- **Aparece en el TP de dimensionamiento:** cuántos AP poner por sede y con qué cableado.

---

## 💡 La idea con una analogía

Un **mozo atendiendo un salón**:
- **WiFi viejo:** un mozo lleva **un pedido por viaje**. Con muchas mesas, todos esperan su turno.
- **OFDMA:** el mozo usa una **bandeja con varios compartimentos** y en un solo viaje lleva pedidos chicos a varias mesas. Sirve para **muchos clientes con pedidos chicos** (IoT, chat, navegación).
- **MU-MIMO:** hay **varios mozos a la vez** (varias antenas), cada uno con un pedido grande para una mesa distinta. Sirve para **pocos clientes con pedidos grandes** (video 4K, VR).
- **Beamforming:** el mozo **camina directo a la mesa** que pidió, en vez de gritar el pedido a todo el salón.
- **Diseñar por capacidad:** contratás mozos según **cuánta gente va a haber en el salón**, no según su tamaño.

---

## 🗺️ La evolución del estándar

```mermaid
flowchart LR
    A["802.11b · 1999<br/>2,4 GHz<br/>11 Mbps"] --> B["802.11a · 1999<br/>5 GHz<br/>54 Mbps"]
    B --> C["802.11g · 2003<br/>2,4 GHz<br/>54 Mbps"]
    C --> D["WiFi 4 · 802.11n · 2009<br/>2,4 y 5 GHz<br/>MIMO · 600 Mbps"]
    D --> E["WiFi 5 · 802.11ac · 2014<br/>5 GHz<br/>MU-MIMO (bajada) · ~7 Gbps"]
    E --> F["WiFi 6 · 802.11ax · 2019<br/>2,4 y 5 GHz<br/>OFDMA · 9,6 Gbps"]
    F --> G["WiFi 6E · 2020<br/>suma 6 GHz"]
    G --> H["WiFi 7 · 802.11be · 2024<br/>2,4, 5 y 6 GHz<br/>320 MHz · 4096-QAM · MLO<br/>~46 Gbps"]
```

> Las velocidades son **teóricas máximas** (todas las antenas, el canal más ancho y la mejor modulación). En la práctica se obtiene bastante menos.

---

## 📊 Conceptos clave

### Qué es WiFi y quién lo certifica

- **IEEE 802.11** es la **norma técnica**.
- **Wi-Fi** es una **marca** de la **Wi-Fi Alliance**, una asociación global sin fines de lucro de fabricantes que:
  - **certifica** productos (sello **Wi-Fi CERTIFIED**): interoperabilidad, seguridad y rendimiento;
  - **promueve** las nuevas generaciones (WiFi 6/6E/7, HaLow).
- Usa **ondas de radio**. Es más lenta que el cable pero mucho más cómoda. El alcance típico es de **decenas de metros** (la PPT dice "100 m como máximo").

### Cómo se mide la calidad de la señal 🔴

| Parámetro | Qué mide | Unidad | Cómo leerlo |
| --- | --- | --- | --- |
| **RSSI** (*Received Signal Strength Indicator*) | **Potencia** de la señal que llega al dispositivo | **dBm** (valores negativos) | −50 dBm es excelente, −67 dBm alcanza para voz y video, −80 dBm es muy débil |
| **SNR** (*Signal-to-Noise Ratio*) | Cuánto **más fuerte es la señal que el ruido** de fondo | **dB** | **Más alto es mejor**. Con poco SNR no se pueden usar modulaciones altas |

> 🔑 Una señal **fuerte pero con mucho ruido** anda mal igual. Por eso se miran **las dos**.

### Las tres bandas 🔴

| Banda | Ventaja | Desventaja | Para qué |
| --- | --- | --- | --- |
| **2,4 GHz** | **Más alcance** y mejor penetración de paredes | **Pocos canales** (3 sin solaparse) y mucha interferencia (microondas, Bluetooth) | IoT, cobertura |
| **5 GHz** | **Más canales** y más velocidad | **Menos alcance** | Capacidad |
| **6 GHz** | Mucho espectro limpio, canales muy anchos | Menor alcance todavía; solo WiFi **6E y 7** | Alta densidad, baja latencia, AR/VR |

> A mayor frecuencia, **más capacidad y menos alcance**.

### Comparativa WiFi 4, 5 y 6 🔴 *(pregunta del final 01/07/26)*

| | **WiFi 4** (802.11n) | **WiFi 5** (802.11ac) | **WiFi 6** (802.11ax) |
| --- | --- | --- | --- |
| Año | 2009 | 2014 | 2019 |
| Bandas | 2,4 y 5 GHz (**primera dual band**) | **Solo 5 GHz** | 2,4 y 5 GHz (6 GHz con **6E**) |
| Velocidad máxima teórica | 600 Mbps | ~6,9 Gbps | 9,6 Gbps |
| Modulación máxima | 64-QAM | 256-QAM | **1024-QAM** (10 bits por símbolo) |
| Novedad clave | **MIMO** (varias antenas) | **MU-MIMO de bajada** y **beamforming** estandarizado | **OFDMA**, MU-MIMO de subida y bajada, **BSS Coloring**, **TWT** (ahorro de batería) |
| Pensado para | Velocidad y alcance | Velocidad (streaming HD/4K) | **Eficiencia con muchos dispositivos** (oficinas, estadios, IoT, BYOD) |

**Velocidad máxima según la cantidad de antenas (lámina de la Wi-Fi Alliance):**

| Antenas | WiFi 4 | WiFi 5 | WiFi 6 |
| --- | --- | --- | --- |
| 1×1 | 75 Mbps | 390 Mbps | 600 Mbps |
| 2×2 | 150 Mbps | 780 Mbps | 1.200 Mbps |
| 3×3 | 450 Mbps | 1.170 Mbps | 1.800 Mbps |
| 4×4 | 600 Mbps | 1.560 Mbps | 2.400 Mbps |

> **2×2** o **4×4** quiere decir cuántas antenas transmiten × cuántas reciben. Cada par suma un **flujo espacial** (*spatial stream*): por eso la velocidad crece con las antenas.

> 🔑 **Para responder en el final:** WiFi 4 trajo la **doble banda y MIMO**. WiFi 5 subió la **velocidad** (solo 5 GHz, MU-MIMO y beamforming). WiFi 6 no busca tanto velocidad sino **eficiencia**: atender **muchos dispositivos a la vez** con **OFDMA**.

### WiFi 6 vs. WiFi 7

| | **WiFi 6** (802.11ax) | **WiFi 7** (802.11be, *Extremely High Throughput*) |
| --- | --- | --- |
| Año | 2019 | 2024 |
| Bandas | 2,4 y 5 GHz | 2,4, 5 y 6 GHz |
| Canal máximo | 160 MHz | **320 MHz** |
| Modulación | 1024-QAM (10 bits) | **4096-QAM** (12 bits) |
| Antenas | MU-MIMO hasta 8×8 | Hasta 16 flujos espaciales |
| Varias bandas a la vez | No: un enlace por vez | **Sí: MLO** (*Multi-Link Operation*) |
| Velocidad teórica | 9,6 Gbps | **~46 Gbps** |
| Latencia típica | Baja (~10 ms) | Muy baja (1 a 5 ms) |
| Pensado para | Hogares, oficinas, IoT | **AR/VR**, streaming 8K, gaming, IA en tiempo real |

**Los tres pilares de WiFi 7:** canales de **320 MHz**, **4096-QAM** y **MLO**.

### Las tecnologías que hacen rendir el WiFi moderno 🔴

| Tecnología | Qué hace | Para qué tráfico |
| --- | --- | --- |
| **MIMO** (*Multiple Input, Multiple Output*) | **Varias antenas** en el AP y en el cliente mandan **varios flujos** a la vez | Más velocidad para un dispositivo |
| **MU-MIMO** (*Multi-User MIMO*) | Las antenas del AP atienden a **varios usuarios en simultáneo**, cada uno con su flujo | **Pocos usuarios pesados** (video, VR) |
| **OFDMA** (*Orthogonal Frequency Division Multiple Access*) | **Divide el canal en subcanales** (*Resource Units*) y los reparte entre varios usuarios **en la misma transmisión** | **Muchos usuarios livianos** (IoT, chat, web): baja la latencia |
| **QAM** (*Quadrature Amplitude Modulation*) | Codifica bits combinando **amplitud y fase**. 1024-QAM = **10 bits por símbolo**; 4096-QAM = **12 bits** | Más velocidad, **solo con buena señal** (SNR alto) |
| **Beamforming** | Ajusta la **fase y amplitud** de cada antena para que las ondas **se sumen en la dirección del cliente** | Mejor alcance y SNR para cada enlace |

> 🔑 **OFDMA y MU-MIMO no compiten, se complementan.** OFDMA reparte **la frecuencia** entre muchos usuarios chicos; MU-MIMO reparte **el espacio** (antenas) entre usuarios grandes.

### Beamforming en detalle

- **Cómo funciona:** el AP calcula dónde está el cliente y corrige la fase de cada antena para concentrar la energía ahí. Lo puede ir ajustando si el cliente se mueve.
  - Con **1 antena** la señal sale en todas direcciones.
  - Con **2 o 4** se forma un **lóbulo principal** apuntado al cliente.
- **Beneficios:** más alcance y **mejor SNR** en ese enlace, más rendimiento y **menos interferencia** (no irradia hacia donde no hay nadie).
- **Limitaciones:**
  - el beamforming **explícito** necesita que **los dos extremos** lo soporten;
  - en lugares con muchos rebotes (*multipath*) cuesta estimar el canal.
- **Riesgo:** expectativas exageradas. **Mejora enlaces puntuales, no arregla un mal diseño de cobertura.** Hay que medir antes y después.
- **Desde cuándo:** estandarizado en **WiFi 5**.

### Cómo diseñar una red WiFi 🔴

**Regla de oro (PPT):** **diseñar primero para capacidad** (concurrencia) y **después ajustar la cobertura** con APs y antenas. Diseñar solo para que "llegue señal" (RSSI) no alcanza.

**Preguntas para definir el alcance:**
- ¿Cuántos dispositivos **concurrentes** habrá por zona? (Con **BYOD** cada persona trae celular, notebook y tablet.)
- ¿Hay aplicaciones **sensibles a la latencia** (voz, video)?
- ¿Hay presupuesto para **PoE+** y una **controladora**?

**Las 7 buenas prácticas:**
1. **Relevar requisitos:** usuarios, tipos de dispositivo y aplicaciones por área.
2. **Survey predictivo y luego físico:** mapas de calor (*heatmaps*) con herramientas como Ekahau o NetSpot, y validarlos en el lugar.
3. **Hardware:** APs WiFi 6/6E/7 con MU-MIMO, OFDMA y beamforming, alimentados por **PoE+**.
4. **Canales:** 2,4 GHz para IoT y alcance; 5 y 6 GHz para capacidad. **Evitar canales solapados**; la controladora ajusta potencia y canal sola (**RRM**).
5. **Seguridad y segmentación:** **WPA3**, **802.1X** (con RADIUS) para usuarios corporativos, **VLAN separadas** para IoT e invitados, y firewall.
6. **QoS:** priorizar voz y video en los APs y switches; vigilar latencia y *jitter*.
7. **Operación continua:** monitoreo, firmware al día y repetir el survey cuando cambian los muebles o la cantidad de gente.

### Diseño por celdas: TIA TSB-162-A 🔴 *(de la PPT de 1C 2026; se tomó en preguntas de final)*

El boletín **TIA TSB-162-A** da pautas de **cableado** para los APs:
- **Celdas cuadradas de 18,3 m × 18,3 m** (60 pies × 60 pies) y una **boca de red (TO)** en el centro de cada una.
- El **AP** puede ir en cualquier punto de la celda: queda a **13 m como máximo** de la boca (la mitad de la diagonal del cuadrado).
- **Dos cables Cat 6A** a cada boca. Cada uno da **10 Gbps**, y ir por **caminos distintos** da redundancia física.
- **Cable horizontal de 80 m como máximo** desde el cuarto de telecomunicaciones, para que con el cable hasta el AP el canal no pase de los 100 m de Ethernet.

**Cantidad de APs según la ocupación (tabla de la PPT de 1C 2026):**

| Personas | APs |
| --- | --- |
| 1 a 25 | 1 |
| 26 a 50 | 2 |
| 51 a 75 | 3 |
| 76 a 100 | 4 |
| 101 a 125 | 5 |
| 126 a 200 | 9 |
| 201 a 300 | 14 |
| 301 a 400 | 18 |
| Hasta 500 | 21 |

> Hasta 125 personas es **un AP cada 25**. Con más gente la tabla crece más rápido, porque la densidad obliga a celdas más chicas.

### WiFi para IoT

| | **WiFi** (2,4/5/6/7) | **WiFi HaLow** (802.11ah) | **LPWAN** (LoRa, NB-IoT) |
| --- | --- | --- | --- |
| Alcance | Corto-medio | **Largo** (opera debajo de 1 GHz) | **Muy largo** (kilómetros) |
| Consumo | Medio-alto | **Bajo** | **Muy bajo** |
| Velocidad | **Alta** | Baja-media | Muy baja |
| Casos | Video, gateways, IoT denso | Sensores a batería, agro | Telemetría remota, medidores |

**Cómo elegir:**
- si el dispositivo es a **batería y tiene que durar años** → HaLow o LPWAN;
- si necesita **video o tiempo real** → WiFi 6/7;
- si hay **muchos dispositivos** juntos → WiFi 6/6E/7, por **OFDMA**, MU-MIMO y **TWT** (*Target Wake Time*: el AP le avisa a cada dispositivo cuándo despertarse).

---

## ⚠️ Ojo con la PPT

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| Lámina 2 | WiFi supera a Bluetooth, GPRS y UMTS porque "**a diferencia de estos**, emplea las ondas de radio" | **Todas** esas tecnologías usan ondas de radio. Lo que distinguió a WiFi fue ser un **estándar interoperable** para redes **locales** |
| Lámina 2 | "Pensado para entornos que **ofrezcan mucha interferencia**" | Al revés: la interferencia **perjudica** al WiFi. Funciona **a pesar** del ruido gracias a la modulación y el SNR |
| Láminas 3 y 5 | "WiFi 1, 2 y 3" | La Wi-Fi Alliance numeró **solo desde WiFi 4** (en 2018). 802.11b/a/g no tienen nombre oficial con número |
| Lámina 3 vs. lámina 6 | WiFi 4 "hasta 450 Mbps" en una, **600 Mbps** con 4×4 en la otra | El máximo de 802.11n es **600 Mbps** (4 antenas, canal de 40 MHz). 450 es el caso típico de 3×3 |
| Lámina 6, columna WiFi 4 | 1×1 = 75 · 2×2 = 150 · 3×3 = 450 | Mezcla anchos de canal: 1×1 y 2×2 están en 20 MHz, 3×3 y 4×4 en 40 MHz. **Con 40 MHz** la serie es 150 · 300 · 450 · 600 |
| Lámina 8 | Pone **MLO** en la fila "MIMO" de WiFi 7 | **MLO** es usar **varias bandas a la vez**, no varias antenas. Lo de MIMO en WiFi 7 es "hasta **16 flujos espaciales**" |
| PPT de 1C 2026 (TSB-162-A) | Celdas de "**60 pies cuadrados / 18,3 m²**" | Son celdas de **60 pies × 60 pies = 18,3 m × 18,3 m** (≈ 335 m²). Con 18,3 m² (un cuarto de 4 × 4,5 m) no tendría sentido el radio de 13 m |

---

## ❓ Preguntas para autoevaluarte

1. ¿Qué diferencia hay entre **IEEE 802.11** y **Wi-Fi**? ¿Qué hace la **Wi-Fi Alliance**?
2. ¿Qué miden **RSSI** y **SNR**? ¿Por qué hay que mirar los dos?
3. Compará las bandas de **2,4, 5 y 6 GHz**.
4. 🎯 *(Final 01/07/26)* Explicá brevemente la **evolución de WiFi** y compará **WiFi 4, 5 y 6**.
5. ¿Qué significa una configuración **4×4**? ¿Por qué sube la velocidad con más antenas?
6. Diferenciá **MU-MIMO** de **OFDMA**. ¿Cuál conviene para muchos sensores y cuál para video 4K?
7. ¿Qué es **1024-QAM** y por qué solo sirve con buena señal?
8. ¿Qué es el **beamforming**? Beneficios, limitaciones y su principal riesgo.
9. ¿Cuáles son los **tres pilares** de WiFi 7?
10. 🎯 ¿Cuál es el mejor método para diseñar una red WiFi para **n usuarios concurrentes**? ¿Cuántos cables Cat 6A van a cada AP y por qué?
11. ¿Qué es **BYOD** y cómo cambia el diseño?
12. ¿Cuándo elegirías **WiFi HaLow** en lugar de WiFi común o de LoRaWAN?

---

## 📌 Qué prestar atención en la clase

- **La comparación WiFi 4 / 5 / 6** (bandas, velocidad y tecnología clave): ya se tomó en un final.
- **OFDMA vs. MU-MIMO** y **beamforming**.
- **Diseñar por capacidad**, el **TSB-162-A** (celdas, 2 × Cat 6A, 13 m) y la tabla de **APs por ocupación**.
- **HaLow vs. LPWAN** para IoT.

---

<sub>⚙️ Guía basada en la PPT de la clase #14 de la cursada 2026, *Infraestructura de Redes WIFI* (Volpi / Giorgi / Llasat), incluidas sus infografías, y en la lámina TSB-162-A de la versión 1C 2026 de la misma PPT (repo público de apuntes guardado en `Material extra/`). Las preguntas de final salen de la recopilación de finales de 1C 2026. Los errores se corrigieron con las normas IEEE 802.11n/ac/ax/be y el boletín TIA TSB-162-A.</sub>
