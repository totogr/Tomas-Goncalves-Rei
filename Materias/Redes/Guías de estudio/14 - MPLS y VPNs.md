# 14 · MPLS y VPNs (Multiprotocol Label Switching)

> 🧩 **Guía de estudio para llegar a la clase con el tema masticado.**
> Basada en la PPT de la clase **#13** de la cursada 2026 (*Redes MPLS*), guardada como `14` en la carpeta de PPTs. Varias láminas son infografías: se leyeron como imagen.
> Es tema **posterior al primer parcial**: entra en el **final**. En los finales de 1C 2026 se tomó dos veces (componentes y funcionamiento; VPN IP vs. VPN MPLS).

---

## 🎯 En una frase

**MPLS** le pega al paquete IP una **etiqueta corta** al entrar a la red del proveedor. Adentro, los routers **reenvían mirando solo la etiqueta**, sin leer la dirección IP. Así combina la **velocidad de la conmutación de capa 2** con la **inteligencia del ruteo de capa 3**, y sobre eso se montan **VPNs, QoS e ingeniería de tráfico**.

---

## 🧭 ¿Por qué importa / dónde encaja?

- **Es la respuesta a la red legacy (guía 07).** En los 90 se montaba IP sobre ATM, y eso tenía problemas:
  - eran **dos redes separadas** que había que gestionar por separado;
  - cada celda ATM sumaba **overhead**;
  - **no escalaba**: agregar un router obligaba a crear un **PVC por cada router existente** (crecimiento cuadrático).
- **Se ubica entre la capa 2 y la 3** (se la suele llamar **"capa 2,5"**): la cabecera MPLS va **entre** la de enlace y la IP.
- **Usa lo que viste en ruteo (guía 09):** las VPN de capa 3 distribuyen sus rutas con **MP-BGP**, y adentro de la red corre un IGP como **OSPF**.
- **Es la WAN típica de una empresa con sucursales.** Por eso aparece en el **TP de dimensionamiento**, donde se compara con **VPN IPsec sobre Internet** y **SD-WAN** (guía 10).

---

## 💡 La idea con una analogía

Un **correo con códigos postales internos**:
- **Sin MPLS**, cada sucursal del correo lee la **dirección completa** del sobre y decide a dónde mandarlo. Es lento y se repite en cada parada.
- **Con MPLS**, la primera sucursal (el **PE de entrada**) lee la dirección una sola vez y pega una **etiqueta de color** que ya dice el recorrido. Las sucursales intermedias (los routers **P**) miran **solo el color**, lo cambian por el de la próxima parada y siguen.
- Al final, la penúltima parada **despega la etiqueta** (*PHP*) y el sobre llega como uno normal.

Además, el correo puede tener **mesas separadas para cada empresa cliente** (las **VRF**). Dos empresas pueden usar la misma numeración interna de oficinas sin que se mezclen sus sobres.

---

## 🗺️ Arquitectura y recorrido de un paquete

```mermaid
flowchart LR
    C1["Cliente A<br/>sede 1"] --> CE1["CE<br/>(router del cliente)"]
    CE1 --> PE1["PE / LER de entrada<br/>elige la FEC y<br/>agrega la etiqueta (PUSH)"]
    PE1 -->|"LSP"| P1["P / LSR<br/>cambia la etiqueta<br/>(SWAP)"]
    P1 -->|"LSP"| P2["P / LSR penúltimo<br/>quita la etiqueta<br/>(POP · PHP)"]
    P2 --> PE2["PE / LER de salida<br/>recibe IP limpio"]
    PE2 --> CE2["CE"]
    CE2 --> C2["Cliente A<br/>sede 2"]
```

| Sigla | Qué es | Qué hace |
| --- | --- | --- |
| **CE** (*Customer Edge*) | Router o switch **del cliente** | Manda los paquetes al proveedor. No sabe nada de MPLS |
| **PE** (*Provider Edge*) | Router de **borde del proveedor** | Recibe al cliente, decide la **FEC**, **pone** la etiqueta. Tiene las **VRF** de cada cliente |
| **P** (*Provider*) | Router del **núcleo** del proveedor | Solo conmuta etiquetas. **No conoce las VPN** de los clientes |
| **LER** (*Label Edge Router*) | El rol de **borde** en MPLS | Etiqueta al entrar y desetiqueta al salir (el PE es un LER) |
| **LSR** (*Label Switching Router*) | El rol de **conmutador de etiquetas** | Agrega, cambia o quita etiquetas según su LFIB (los P son LSR) |
| **LSP** (*Label Switched Path*) | El **camino** predefinido | La secuencia de etiquetas que sigue una FEC de punta a punta. Es **unidireccional** |

> 🔑 **CE/PE/P** es la mirada del **servicio** (quién es cliente y quién proveedor). **LER/LSR** es la mirada de **MPLS** (quién etiqueta y quién conmuta). Un PE es un LER y un P es un LSR.

---

## 📊 Conceptos clave

### Los tres conceptos que hacen funcionar MPLS 🔴

| Concepto | Qué es | Ejemplo |
| --- | --- | --- |
| **FEC** (*Forwarding Equivalence Class*) | Un **grupo de paquetes que se tratan igual**: mismo camino y mismo tratamiento. Se decide **una sola vez**, en el PE de entrada | Toda la voz de la sede 1 hacia la sede 2 es una FEC; los datos, otra |
| **LFIB** (*Label Forwarding Information Base*) | La **tabla de reenvío por etiquetas** de cada LSR: etiqueta de entrada → operación, etiqueta de salida e interfaz | Entra 100 → sale 200 por Gi0/0; entra 300 → **pop** por Gi0/2 |
| **LDP** (*Label Distribution Protocol*) | El protocolo con el que los LSR **se avisan qué etiqueta usar** para cada FEC | Arma los LSP siguiendo las rutas del IGP |

> Para **ingeniería de tráfico** (elegir caminos que no son el más corto) se usa **RSVP-TE** en lugar de LDP. La PPT lo nombra solo de pasada, entre los requisitos del IETF.

### Las tres operaciones sobre la etiqueta 🔴

| Operación | Dónde | Qué hace |
| --- | --- | --- |
| **PUSH** (*imponer*) | PE / LER de **entrada** | Agrega la etiqueta según la FEC |
| **SWAP** (*intercambiar*) | P / LSR del **núcleo** | Cambia la etiqueta por la que indica la LFIB y reenvía |
| **POP** (*quitar*) | El **penúltimo** router (**PHP**) o el PE de salida | Saca la etiqueta |

**PHP** (*Penultimate Hop Popping*): el **penúltimo** router quita la etiqueta para que el PE de salida reciba un paquete IP común. Así el PE **no hace dos búsquedas** (una por etiqueta y otra por IP).

### La cabecera MPLS 🔴

Mide **32 bits (4 bytes)** y va **entre la cabecera de capa 2 y la de capa 3** (por eso "capa 2,5").

| Campo | Bits | Para qué |
| --- | --- | --- |
| **Label** | 20 | La etiqueta: identifica el camino (LSP) |
| **EXP** (hoy *Traffic Class*) | 3 | La **clase de servicio**: prioriza voz, video o datos (QoS) |
| **S** (*Bottom of Stack*) | 1 | **1** = es la última etiqueta de la pila; **0** = hay más abajo |
| **TTL** | 8 | Se decrementa en cada salto; en 0 se descarta (evita bucles) |

Orden en el cable: **Label · EXP · S · TTL** (20 + 3 + 1 + 8 = 32).

> Puede haber **varias etiquetas apiladas** (*label stack*). En una VPN, por ejemplo, la de afuera dice **a qué PE** ir y la de adentro **a qué VPN** pertenece el paquete. Para eso sirve el bit **S**.

### VRF: un router, muchas tablas 🔴

**VRF** (*Virtual Routing and Forwarding*): varias **tablas de ruteo independientes** dentro del **mismo router físico**.
- **Sin VRF:** el cliente A y el B, que usan los dos `192.168.1.0/24`, chocan en la única tabla del proveedor.
- **Con VRF:** cada cliente tiene **su propia tabla** (VRF A, VRF B). Pueden usar **IPs iguales o superpuestas** sin conflicto, y su tráfico queda **separado lógicamente**.
- Para el proveedor es lo que hace viable el negocio: **miles de clientes en pocos routers PE**, sin un router físico por cliente.

### VPN de capa 2 vs. VPN de capa 3 🔴

| | **L2VPN** | **L3VPN** |
| --- | --- | --- |
| Qué transporta | **Tramas Ethernet** del cliente | **Paquetes IP** del cliente |
| ¿El proveedor participa del ruteo? | **No**: ni siquiera conoce las IPs del cliente | **Sí**: guarda las rutas del cliente en una **VRF** |
| Quién rutea | El **cliente**, por su cuenta | El **proveedor**, entre las sedes |
| Cómo se distribuyen las rutas | No hay rutas del cliente en el proveedor | **MP-BGP** entre los PE |
| Tecnologías | **VPWS** (punto a punto, *pseudowire*) y **VPLS** (multipunto, como un switch gigante) | VRF + MP-BGP |
| Cuándo conviene | Mantener **el mismo dominio de capa 2** entre sitios | Conectar **muchas sedes IP** sin que el cliente arme el ruteo |
| Ejemplo (PPT) | **Unir dos data centers** como si fuera un cable Ethernet largo | **Casa Central + Córdoba, Neuquén, Mendoza y Rosario** en una VPN |

### Qué servicios da MPLS (PPT)

- **VPNs** multisede, con VRF para aislar a cada cliente.
- **QoS**: prioriza las aplicaciones críticas con los bits **EXP**.
- **Convergencia** de voz, video y datos en una misma red.
- **Ingeniería de tráfico**: reparte la carga y evita cuellos de botella.
- **Interconexión con data centers** y nube privada.
- **Escalabilidad y seguridad** para empresas (segmentación y gestión centralizada).

**Unified MPLS** usa **una sola infraestructura MPLS/IP** del operador para todo lo que antes iba por redes separadas:
- L3VPN y L2VPN corporativas;
- **voz y TDM** por emulación de circuitos;
- **backhaul móvil** (3G, 4G y 5G);
- Internet y conexión a data centers.

### MPLS vs. IP-VPN vs. SD-WAN (lámina de comparación) 🔴

| | **MPLS** | **IP-VPN** | **SD-WAN** |
| --- | --- | --- | --- |
| Base | Conmutación por etiquetas en la red del proveedor | Ruteo IP con aislamiento lógico | Ruteo **por software** sobre varios enlaces |
| Costo | **Alto** (enlaces dedicados y contrato) | Medio-alto | **Bajo** (usa Internet y varios enlaces) |
| Flexibilidad | Baja | Moderada | **Alta** |
| Recuperación ante fallas | **Rápida** (< 50 ms con *Fast Reroute*) | Lenta | Rápida, según políticas |
| Seguridad | **Segmentación, sin cifrado** por defecto | Parecida a MPLS | **Cifrado**, firewall y control de acceso integrados |
| Dependencia del proveedor | Alta | Alta | **Baja** |
| Nube y SaaS | Limitada | Limitada | **Optimizada** |

> 🔑 **Conclusión de la cátedra:** **no hay una tecnología óptima para todo**. Se elige según el negocio, la infraestructura que ya existe, los costos y cómo va a crecer la red. MPLS da **previsibilidad, QoS y un SLA**; SD-WAN, **flexibilidad y costo bajo**.

### MPLS en el dimensionamiento (conclusiones de la PPT)

La última lámina conecta MPLS con el diseño de una red corporativa, como la del TP:
- **dimensionar no es mirar solo el ancho de banda nominal:** hay que considerar concurrencia, picos, crecimiento, latencia, disponibilidad, criticidad y redundancia;
- **QoS y segmentación** son clave cuando por la misma red pasan tráficos con exigencias distintas (**SCADA/OT**, voz, video, aplicaciones críticas);
- para una red corporativa como la analizada alcanza con **IP, OSPF, Ethernet, QoS, segmentación y una WAN tradicional**, sin sumar complejidad innecesaria;
- **diseñar pensando en la evolución:** una red bien estructurada hoy permite sumar después **SD-WAN, cloud, SASE y automatización** sin rehacerla.

> 📎 **Un ejemplo de WAN regional** (el TP de 1C 2026, que está en un repo público): 5 sedes unidas en **malla parcial**. Cada sede tiene un **enlace principal MPLS** y uno de **respaldo por VPN IPsec sobre fibra FTTH**. Los dos los gestiona **SD-WAN**, y **OSPF** elige el camino con el **costo** de cada enlace (costo = ancho de banda de referencia / ancho de banda del enlace), así que siempre prefiere el MPLS. El método de cálculo del ancho de banda está en [Parciales anteriores resueltos](Parciales%20anteriores%20resueltos.md#dimensionar-el-ancho-de-banda-de-una-sede-ejercicio-nuevo).

---

## ⚠️ Ojo con la PPT

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| Lámina "Cabecera MPLS" (dibujo) | Dibuja los campos en el orden **TTL · S · EXP · Label** | El orden real es **Label (20) · EXP (3) · S (1) · TTL (8)**. La lista de campos de la misma lámina sí está bien |
| Lámina 11 | Llama **"Switch"** a la operación de cambiar la etiqueta | Se llama **SWAP**. Las tres operaciones son **push, swap y pop** |
| Lámina 10 | "El TTL **sustituye** el campo TTL de la cabecera IP" | El TTL de IP **no desaparece**: al entrar se **copia** al TTL de MPLS, y al salir vuelve a la cabecera IP |
| Lámina 4 | "Surge el modelo de red IP" | Es el modelo **IP sobre ATM** (superpuesto, *overlay*): routers IP montados sobre la red ATM |
| Comparación final | "IP-VPN" como columna aparte de MPLS | Una **VPN de capa 3 sobre MPLS también es una IP-VPN**. En la tabla, "IP-VPN" quiere decir una VPN IP gestionada **sin** las ventajas de etiquetas (sin *Fast Reroute* ni ingeniería de tráfico) |
| Campo EXP | "bits experimentales" | Desde 2009 (RFC 5462) se llama **Traffic Class (TC)**. Se sigue usando para QoS |

---

## ❓ Preguntas para autoevaluarte

1. ¿Qué problemas tenía el modelo **IP sobre ATM** que MPLS vino a resolver?
2. ¿Por qué se dice que MPLS es **"capa 2,5"**? ¿Dónde se inserta la cabecera?
3. Nombrá los **cuatro campos** de la cabecera MPLS con sus bits. ¿Para qué sirve el bit **S**?
4. Diferenciá **CE, PE y P**, y **LER y LSR**.
5. Explicá **FEC, LFIB y LDP** con un ejemplo.
6. Contá el recorrido de un paquete por una red MPLS usando **push, swap y pop**. ¿Qué es el **PHP** y para qué sirve?
7. ¿Qué es una **VRF**? ¿Cómo permite que dos clientes usen la misma red `192.168.1.0/24`?
8. Compará **L2VPN** y **L3VPN**: qué transporta cada una, quién rutea y un ejemplo de uso.
9. Compará **MPLS, IP-VPN y SD-WAN** en costo, flexibilidad, seguridad y recuperación ante fallas.
10. 🎯 *(Final 06/07/26)* ¿Qué diferencia hay entre una **VPN IP** y una **VPN MPLS**?
11. ¿Qué es **Unified MPLS**?

---

## 📌 Qué prestar atención en la clase

- **Componentes y recorrido del paquete** (CE → PE → P → PE → CE, con push/swap/pop): es la pregunta de final más repetida del tema.
- La **cabecera** (20 + 3 + 1 + 8) y para qué sirve cada campo.
- **VRF** y la diferencia **L2VPN vs. L3VPN**.
- La tabla **MPLS vs. IP-VPN vs. SD-WAN** y la idea de que no hay una tecnología óptima para todo.

---

<sub>⚙️ Guía basada en la PPT de la clase #13 de la cursada 2026, *Redes MPLS* (Volpi / Giorgi / Llasat), incluidas sus infografías. Las preguntas de final salen de la recopilación de finales de 1C 2026 y de los apuntes de cursadas anteriores guardados en `Material extra/`. Los errores de la PPT se corrigieron con los RFC 3031, 3032 y 5462 del IETF.</sub>
