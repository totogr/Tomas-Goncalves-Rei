# Redes

Material de la materia **Redes**: telecomunicaciones, medios de transmisión, modelo de capas, protocolos y enrutamiento.

Las PPTs son de la cátedra (Ing. Marcelo E. Volpi, Ing. Lucas Giorgi, Ing. Vanesa Llasat). El material se va sumando clase a clase.

## Contenido

| Carpeta / Archivo | Descripción |
| --- | --- |
| [`Guías de estudio/`](Gu%C3%ADas%20de%20estudio/) | Guías para llegar a cada clase con el tema entendido (analogías, diagramas, tablas y autoevaluación). |
| [`Teoría (PPTs de la cátedra)/`](Teor%C3%ADa%20%28PPTs%20de%20la%20c%C3%A1tedra%29/) | Presentaciones teóricas de la cátedra, numeradas según el orden de las clases. |
| [`Resúmenes/`](Res%C3%BAmenes/) | Resúmenes de clases y apuntes de estudio. |
| [`Material extra/`](Material%20extra/) | Material de terceros: consignas de parciales y finales anteriores, apuntes de otros alumnos (GitHub y Notion), con su fuente. Lo que sirve se vuelca, revisado, en las guías, el resumen y los parciales resueltos. |

## Temario y PPTs

| # | Tema | PPT |
| --- | --- | --- |
| 01 | Introducción a las telecomunicaciones y redes | ✅ |
| 02 | Conceptos de la transmisión de datos (señales, generalidades) | ✅ |
| 03 | Redes de datos y modelo de capas (OSI) | ✅ |
| 04 | Infraestructura de redes — tecnologías de cobre (par trenzado) | ✅ |
| 05 | Infraestructura de redes — fibra óptica (single vs. multimode) | ✅ |
| 06 | Redes en el centro de datos (Data Center) | ✅ |
| 07 | Redes legacy y protocolos de capa 2 | ✅ |
| 08 | Protocolo de capa 3 — Internet Protocol (IP) | ✅ |
| 09 | Enrutamiento estático y dinámico (BGP y OSPF) | ✅ (dentro de la `08b`, clase #9 de 2026) |
| 10 | NFV — virtualización de funciones de red | ✅ |
| 11 | Datagrama IP, TCP y UDP | ✅ |
| 12 | Protocolos de capas 5, 6 y 7 (sesión, presentación y aplicación) | ✅ (clase #11 de 2026) |
| 13 | IoT y redes industriales (IIoT): LoRaWAN, Modbus, HART, PROFINET, MQTT, OPC UA | ✅ (clase #12 BIS de 2026, tema de final) |
| 14 | MPLS: etiquetas, VRF, L2VPN y L3VPN, MPLS vs. SD-WAN | ✅ (clase #13 de 2026, tema de final) |
| 15 | Redes WiFi: WiFi 4 a 7, MIMO, OFDMA, beamforming, diseño (TSB-162-A) | ✅ (clase #14 de 2026, tema de final) |
| 16 | RAN: de 1G a 5G, RAN en OSI, D-RAN, C-RAN, Open RAN y v-RAN | ✅ (clase #15 de 2026, tema de final) |
| 17 | Dimensionamiento de una red corporativa: ejemplo de la cátedra con casa central y 4 sucursales | ✅ (cursada 2C 2026, **base del segundo parcial**) |
| 18 | SD-WAN: underlay y overlay, ruteo por políticas, selección dinámica de caminos | ✅ (cursada 2C 2026) |

> 🎯 **Primer parcial (miércoles 4/11):** entra del tema **01 al 12**. La clase #11 (capas 5, 6 y 7) es lo último que entra. Para estudiar: [Resumen simple](Gu%C3%ADas%20de%20estudio/Resumen%20simple.md) (para entender), [Resumen para el parcial](Gu%C3%ADas%20de%20estudio/Resumen%20para%20el%20parcial.md) y [Parciales anteriores resueltos](Gu%C3%ADas%20de%20estudio/Parciales%20anteriores%20resueltos.md).

> Las PPTs con sufijo **`b`** son las versiones ampliadas de la cursada 2026. La **`08b`** (clase #9) trae por primera vez el material de **Sistemas Autónomos, BGP y OSPF**, que antes solo estaba en el resumen de [`Resúmenes/`](Res%C3%BAmenes/). La **`11b`** (clase #10) es la de **Protocolos de capa 4 (TCP y UDP)**, y la **`12`** (clase #11) la de **Protocolos de capas 5, 6 y 7**. La **`10b`** (clase #16) amplía NFV: planos de gestión, control y datos, MANO, edge/fog y NFV con IA.

> 🎓 **Final:** entra todo el programa (01 a 18). Para estudiar: [Preguntas de final resueltas](Gu%C3%ADas%20de%20estudio/Preguntas%20de%20final%20resueltas.md), con las 13 fechas de final de 1C 2025 a 1C 2026 agrupadas por tema y con respuesta corta.

## Estructura

```
Redes/
├── Teoría (PPTs de la cátedra)/
│   ├── 01 - Introducción a las Telecomunicaciones y Redes.pdf
│   ├── 02 - Conceptos de la Transmisión de Datos.pdf
│   ├── 03 - Redes de Datos y Modelo de Capas.pdf
│   ├── 04 - Infraestructura de Redes - Tecnologías de Cobre.pdf
│   ├── 04b - Cobre (ampliación 2026).pdf
│   ├── 05 - Infraestructura de Redes - Fibra Óptica.pdf
│   ├── 05b - Fibra Óptica (ampliación 2026).pdf
│   ├── 06 - Redes en el Centro de Datos.pdf
│   ├── 06b - Datacenter (ampliación 2026).pdf
│   ├── 07 - Redes Legacy y Protocolos de Capa 2.pdf
│   ├── 07b - Legacy y Capa 2 (ampliación 2026).pdf
│   ├── 08 - Protocolo de Capa 3 - Internet Protocol (IP).pdf
│   ├── 08b - IP, Sistemas Autónomos y Routing BGP-OSPF (ampliación 2026).pdf
│   ├── 10 - NFV - Virtualización de Funciones de Red.pdf
│   ├── 10b - NFV (ampliación 2026).pdf
│   ├── 11 - Datagrama IP, TCP y UDP.pdf
│   ├── 11b - Capa 4 TCP y UDP (ampliación 2026).pdf
│   ├── 12 - Protocolos Capa 5, 6 y 7 - Sesión, Presentación y Aplicación.pdf
│   ├── 13 - IoT y Redes Industriales (IIoT).pdf
│   ├── 14 - MPLS (Multiprotocol Label Switching).pdf
│   ├── 15 - Infraestructura de Redes WiFi.pdf
│   ├── 16 - RAN - Radio Access Network.pdf
│   ├── 17 - Dimensionamiento de una Red Corporativa.pdf
│   └── 18 - SD-WAN.pdf
├── Resúmenes/
│   └── Clase 07-11 - Enrutamiento Dinámico (BGP y OSPF).pdf
└── Material extra/
    ├── Parciales y finales anteriores/
    ├── Apuntes GitHub (Ciliberto 1C 2026)/
    ├── Apuntes GitHub (González Alejo 1C 2025)/
    └── Apuntes Notion/
```

_Se irá completando con más resúmenes, guías y material a medida que se agregue contenido._
