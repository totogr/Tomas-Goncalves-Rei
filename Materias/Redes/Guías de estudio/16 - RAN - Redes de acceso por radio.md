# 16 · RAN — Redes de acceso por radio (de 1G a 5G y v-RAN)

> 🧩 **Guía de estudio para llegar a la clase con el tema masticado.**
> Basada en la PPT de la clase **#15** de la cursada 2026 (*RAN – Radio Access Network*), guardada como `16` en la carpeta de PPTs.
> Es tema **posterior al primer parcial**: entra en el **final**. En el del 01/07/26 se pidió "explicar RAN y v-RAN en el modelo PSK", y en los apuntes de otras cursadas aparece "estructurar los protocolos de la RAN según OSI".

---

## 🎯 En una frase

La **RAN** es la parte de la red celular que **conecta el celular (UE) con el núcleo del operador por radio**: antenas, **unidad de radio (RRU)** y **unidad de banda base (BBU)**. Su historia es la de ir **separando y virtualizando** esas piezas: primero todo junto en el sitio (**RAN tradicional**), después la radio en la torre y la BBU abajo (**D-RAN**), luego las BBU juntas en un centro (**C-RAN**), con interfaces abiertas entre fabricantes (**Open RAN**) y finalmente como **software sobre servidores comunes** (**v-RAN**, que es NFV aplicado a la RAN).

---

## 🧭 ¿Por qué importa / dónde encaja?

- **Es la "última milla" inalámbrica del celular,** igual que el cobre o la fibra son la de una casa (guías 04 y 05).
- **Se mapea en las 3 capas inferiores de OSI** (guía 03).
- **Usa modulación** (guía 02): **PSK, QPSK y QAM**.
- **v-RAN es NFV aplicado a la radio** (guía 10): las funciones de la BBU pasan a ser **VNF** sobre servidores **COTS**.
- **Se contrapone a LoRaWAN** para IoT (guía 13): 5G para alta velocidad y LPWAN para millones de sensores de bajo consumo.

---

## 💡 La idea con una analogía

Una **cadena de radios FM** que va evolucionando:
- **RAN tradicional:** cada pueblo tiene su **radio completa** (antena, transmisor y estudio) en un solo edificio, de una sola marca. Para mejorar hay que cambiar todo el equipo de cada pueblo.
- **D-RAN:** el **transmisor sube a la torre** pegado a la antena y el **estudio queda abajo**, unidos por fibra. Se pueden cambiar por separado.
- **C-RAN:** **todos los estudios se mudan a un edificio central** y cada pueblo deja solo la antena y el transmisor. Un estudio puede ayudar a otro cuando tiene más trabajo.
- **Open RAN:** el transmisor de una marca puede **hablar con el estudio de otra**, porque las conexiones están estandarizadas.
- **v-RAN:** el estudio deja de ser una consola dedicada y pasa a ser **software en computadoras comunes**.

---

## 🗺️ Estructura de la RAN

```mermaid
flowchart LR
    UE["📱 UE<br/>equipo del usuario"] -- "interfaz aérea<br/>(radio)" --> ANT["Antena"]
    ANT --- RRU["RRU / RRH<br/>radio remota:<br/>analógico ↔ digital"]
    RRU -- "fronthaul<br/>(fibra)" --> BBU["BBU<br/>banda base:<br/>codificación, modulación,<br/>recursos de radio"]
    BBU -- "backhaul" --> CORE["Core del operador<br/>(red IP: EPC en 4G, 5GC en 5G)"]
```

| Pieza | Qué hace |
| --- | --- |
| **UE** (*User Equipment*) | El celular, la tablet o el dispositivo IoT |
| **Antena** | En torres o estructuras altas para cubrir más |
| **RRU / RRH** (*Remote Radio Unit / Head*) | Convierte la señal **analógica del aire ↔ digital**. Trabaja en las bandas que asigna el regulador (puede ser multibanda) |
| **BBU** (*Baseband Unit*) | El "cerebro": **codificación de canal, modulación, asignación de recursos de radio, control de acceso** y armado de tramas |
| **Fronthaul** | El enlace **RRU ↔ BBU**: fibra de muy alta capacidad y baja latencia |
| **Backhaul** | El enlace **BBU ↔ core**: hoy, una **red IP** |

**Qué gestiona la RAN** (no solo transmite):
- **recursos de radio:** frecuencias, canales y potencia según la demanda;
- **interferencias** entre usuarios;
- **movilidad (*handover*):** pasa la llamada de una antena a otra sin cortar;
- **QoS:** prioriza llamadas, video o mensajes según el servicio.

---

## 📊 Conceptos clave

### Las generaciones móviles 🔴

| Gen. | Años | Velocidad (orden) | Qué trajo |
| --- | --- | --- | --- |
| **1G** | 80 | 2,4 kbps | **Voz analógica**, terminales grandes, sin seguridad |
| **2G** | 90 | decenas de kbps (64 kbps) | **Voz digital (GSM)**, **SMS**, roaming. Con GPRS/EDGE, primeros datos |
| **3G** | 2000 | ~2 Mbps (decenas con HSPA) | **Datos móviles**: navegación, videollamada, el **smartphone** |
| **4G / LTE** | 2010 | > 100 Mbps | **Todo IP** (desaparece la conmutación de circuitos en el acceso), streaming, juegos, pagos |
| **5G** | 2020 | 1 a 10 Gbps | **Baja latencia**, **IoT masivo**, RAN **virtualizada y abierta**, *network slicing* |
| **6G** | (investigación) | — | Nativa en la nube, **IA** en la operación, **satélites**, máquina a máquina masiva |

### La RAN en el modelo OSI 🔴 *(pregunta de final)*

La RAN trabaja casi toda en las **tres capas inferiores**:

| Capa OSI | Protocolo en la RAN | Qué hace |
| --- | --- | --- |
| **3 · Red** | **RRC** (*Radio Resource Control*) | **Señalización** entre el UE y la red: **establece, mantiene y libera** la conexión, maneja la movilidad |
| **2 · Enlace** | **PDCP** (*Packet Data Convergence Protocol*) | **Compresión de cabeceras**, **cifrado** e **integridad** |
| | **RLC** (*Radio Link Control*) | **Segmenta y rearma** los datos y **retransmite** lo que llega mal (ARQ) |
| | **MAC** (*Medium Access Control*) | **Asigna los recursos de radio**, organiza el acceso al medio compartido y aplica **QoS** |
| **1 · Física** | **Interfaz aérea** | Transmite los bits por el espectro: **codificación de canal y modulación** (QPSK, 16-QAM…) |

> **Orden de la capa 2, de arriba hacia abajo:** PDCP → RLC → MAC. Un paquete que baja primero se **comprime y cifra** (PDCP), después se **parte** (RLC) y al final se le **asigna un lugar en el aire** (MAC).

### PSK y QPSK: la modulación de la capa física 🔴

- **PSK** (*Phase Shift Keying*): la portadora cambia de **fase** entre un **número fijo de valores**, según una señal **digital**.
  - Se diferencia de la PM analógica en que la fase **salta** entre estados en vez de variar en forma continua.
- **QPSK** (*Quadrature PSK*): **4 fases** (por ejemplo, ±45° y ±135°), así que cada símbolo lleva **2 bits** (00, 01, 10, 11).
  - Es **robusta frente al ruido**: las fases están muy separadas y el receptor se equivoca poco. Por eso se usa cuando la señal es débil.
- **16-QAM, 64-QAM y más:** combinan **fase y amplitud** para meter **más bits por símbolo**, pero necesitan **mejor señal** (más SNR).
- **La red elige sola** según la calidad del enlace: cerca de la antena usa QAM alta; lejos o con ruido baja a QPSK. Se llama **modulación adaptativa**.

> 🎯 **"Explicar RAN y v-RAN en el modelo PSK" (final 01/07/26).** Cómo armarla:
> 1. qué es la RAN y sus piezas (UE, antena, RRU, BBU);
> 2. **dónde entra PSK:** en la **capa física**, la **interfaz aérea**, y la ejecuta la **BBU**;
> 3. qué cambia con **v-RAN:** esa misma modulación (y el resto del procesamiento de banda base) pasa a correr **como software** en servidores comunes, partida en **DU y CU**.

### Las arquitecturas de la RAN 🔴

| Arquitectura | Qué cambia | Ventaja | Límite |
| --- | --- | --- | --- |
| **RAN tradicional** | Antena, radio y BBU **integradas en la estación base**, de **un solo fabricante**. Cada sitio es autónomo | Simple; buena para **baja densidad** (2G/3G) | **No escala**: cualquier mejora obliga a ir a cada sitio a cambiar equipos |
| **D-RAN** (*Distributed*) | La **RRH sube a la torre** junto a la antena; la **BBU queda abajo**, unidas por **fibra** | Menos pérdida de señal; se cambian por separado; mantenimiento modular | Cada BBU atiende solo **su** sitio: no comparte recursos |
| **C-RAN** (*Centralized / Cloud*) | Las BBU se **juntan en un centro** (*BBU hotel* o *BBU pool*); en el sitio queda la RRH | **Comparte recursos** entre celdas, coordina interferencias, gestión más simple | Depende de un **fronthaul** de fibra muy bueno: **difícil en zonas rurales** |
| **Open RAN** | **Interfaces abiertas y estandarizadas** entre radio, DU y CU (O-RAN Alliance) | **Mezclar fabricantes**, más competencia, nuevas funciones por software | Integrar varios proveedores es más complejo |
| **v-RAN** (*virtualizada*) | Las funciones de la BBU corren como **software sobre servidores COTS** | **Escala** según la demanda, se actualiza por software, menos **CAPEX y OPEX** | Necesita *edge cloud* cerca y orquestación |

> Nota de la PPT: muchos fabricantes consideran a la **D-RAN** como parte de la RAN tradicional, una evolución natural.

> 🔑 **C-RAN** junta las BBU **en un lugar**. **v-RAN** las convierte **en software**. **Open RAN** permite que sean **de distintos fabricantes**. Se pueden combinar: una RAN puede ser centralizada, virtualizada y abierta a la vez.

### Cómo se parte la BBU en v-RAN

| Bloque | Qué hace | Dónde va |
| --- | --- | --- |
| **vDU** (*Distributed Unit*) | **Capa 1** y parte de la **2** (MAC): lo que necesita **tiempo real** | **Cerca de la radio**, para que el fronthaul tenga poca latencia |
| **vCU** (*Centralized Unit*) | El resto de la **2** (RLC, PDCP) y la **3** (**RRC**, movilidad, seguridad) | **Centralizada** en un data center o *edge cloud* |
| **Core virtual** | El núcleo móvil (EPC en 4G, 5GC en 5G) como software | Data center del operador |

> v-RAN **aplica NFV a la RAN**: reemplaza el hardware propietario, **desagrega** la arquitectura y abre las interfaces.

**Para qué se usa v-RAN:**
- redes **5G** comerciales: escala dinámica y despliegue rápido;
- **edge computing**: vehículos conectados, videoanalítica, AR/VR;
- **industria 4.0**: robots, mantenimiento predictivo;
- **ciudades inteligentes**: alumbrado, tránsito, seguridad, energía.

### 5G vs. LoRaWAN para IoT

| | **5G (v-RAN / C-RAN)** | **LoRaWAN** |
| --- | --- | --- |
| Para qué | **Alta velocidad**, baja latencia, aplicaciones críticas | **Pocos datos**, de vez en cuando, a **kilómetros** |
| Consumo | Alto | **Muy bajo** (años con una batería) |
| Espectro | **Licenciado** (del operador) | **Libre** (sin licencia) |
| Ejemplos | Video, robots, vehículos | Medidores, agro, monitoreo ambiental |

- **LoRa** es la **capa física** (la modulación de radio).
- **LoRaWAN** es el **protocolo de red** que define cómo hablan los **dispositivos finales**, los **gateways**, el **network server** y el **application server**.

> 🔑 **No compiten, se complementan.** La red del futuro **combina** 5G para lo crítico y rápido con LPWAN para millones de sensores. Ver la [guía 13](13%20-%20IoT%20y%20redes%20industriales%20%28IIoT%29.md).

### Hacia 6G y el *network slicing*

- **6G** (en investigación): redes **nativas en la nube**, **automatización con IA**, comunicación **máquina a máquina masiva**, integración con **satélites** y redes no terrestres.
- **Network slicing:** crear **redes virtuales independientes sobre la misma infraestructura física**, cada una con sus garantías. Por ejemplo, en la misma antena:
  - un *slice* para **IoT** masivo;
  - uno para **video**;
  - uno para **servicios críticos**;
  - uno para **aplicaciones industriales**.
- **Conclusión de la PPT:** D-RAN sigue sirviendo para despliegues simples; C-RAN optimiza recursos; **v-RAN es lo más flexible**; LoRaWAN es la opción para IoT de largo alcance y bajo consumo. **Van a convivir.**

---

## ⚠️ Ojo con la PPT y los apuntes

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| PPT, lámina 11 (y la respuesta del final 01/07/26) | QPSK "**optimiza la detección y corrección de errores**" | La modulación **no corrige errores**: eso lo hace la **codificación de canal** (y RLC con retransmisiones). QPSK es **robusta al ruido** porque sus 4 fases están muy separadas, así que el receptor **comete menos errores** |
| PPT, lámina 19 | "Se desagrega la BBU **en dos bloques**" y lista vBBU, vDU, vCU y VPC | La BBU se parte en **dos: DU y CU**. "vBBU" es el nombre de la BBU virtualizada **entera**, no un tercer bloque. El **VPC** (*Virtual Packet Core*) es el **núcleo**, no parte de la RAN |
| PPT, lámina 6 | Open RAN "impulsado por **Nokia** y la O-RAN Alliance" | La **O-RAN Alliance** la fundaron **operadores** (AT&T, China Mobile, Deutsche Telekom, NTT Docomo y Orange, en 2018). Los fabricantes se sumaron después |
| Apuntes de otras cursadas | vRAN corre "**BNFs**" sobre servidores "x86 o **Risk**" | Son **VNFs** (*Virtual Network Functions*) sobre servidores x86 o **RISC** (por ejemplo, ARM) |

---

## ❓ Preguntas para autoevaluarte

1. ¿Qué es la RAN y qué gestiona además de transmitir? Nombrá sus piezas (UE, antena, RRU, BBU, fronthaul, backhaul).
2. Resumí la evolución de **1G a 5G**: qué trajo cada una.
3. 🎯 ¿Cómo se estructuran los protocolos de la RAN según el **modelo OSI**? Ubicá RRC, PDCP, RLC y MAC.
4. ¿Qué es **PSK**? ¿Cuántos bits lleva un símbolo **QPSK**? ¿Por qué se usa QPSK con mala señal y QAM alta con buena?
5. 🎯 *(Final 01/07/26)* Explicá los conceptos de **RAN y v-RAN en el modelo PSK**.
6. Compará **RAN tradicional, D-RAN y C-RAN**. ¿Cuál es el límite de cada una?
7. ¿Qué agrega **Open RAN**? ¿Y **v-RAN**? ¿Pueden darse juntas?
8. ¿Qué hacen la **vDU** y la **vCU**, y por qué la vDU va cerca de la antena?
9. ¿Por qué se dice que v-RAN es **NFV aplicado a la RAN**?
10. Compará **5G y LoRaWAN** para IoT. Diferenciá **LoRa** de **LoRaWAN**.
11. ¿Qué es el **network slicing**? Dá un ejemplo con tres *slices*.

---

## 📌 Qué prestar atención en la clase

- **La RAN en el modelo OSI** (RRC / PDCP / RLC / MAC / física): pregunta de final.
- **PSK y QPSK** y dónde entran en la RAN.
- La secuencia **tradicional → D-RAN → C-RAN → Open RAN → v-RAN** y qué cambia en cada paso.
- **5G vs. LoRaWAN** y **6G / slicing** como cierre.

---

<sub>⚙️ Guía basada en la PPT de la clase #15 de la cursada 2026, *RAN – Radio Access Network* (Volpi / Giorgi / Llasat), incluidas sus infografías. Las preguntas de final salen de la recopilación de finales de 1C 2026 y de los apuntes de cursadas anteriores guardados en `Material extra/`. Los errores se corrigieron con la arquitectura 3GPP (split CU/DU) y la documentación de la O-RAN Alliance.</sub>
