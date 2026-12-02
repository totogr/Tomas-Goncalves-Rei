# 10 · NFV — Virtualización de funciones de red

> 🧩 **Guía de estudio para llegar a la clase con el tema masticado.**
> Basada en la PPT 10 de la cátedra (*NFV — Virtualización de Funciones de Red*) y el temario del plan de estudios.
> 🆕 Ampliada con la PPT de la clase **#16** de 2026 (guardada como `10b`): planos de gestión, control y datos, MANO, funciones de red de un operador, edge/fog/cloud y NFV con IA. Ver la sección [Ampliación 2026](#-ampliación-2026-clase-16-nfv-en-la-red-del-operador). Entra en el **final** (en el del 06/07/26 se pidió "explicar NFV y su relación con SD-WAN", y en el del 01/07/26, "orquestación e IaaS").

---

## 🎯 En una frase

**NFV (Network Functions Virtualization)** es la idea de tomar funciones de red que antes vivían en **hardware dedicado** (routers, firewalls físicos) y correrlas como **software sobre servidores genéricos** — el mismo salto que llevó de las máquinas físicas a las **VMs, la nube y los contenedores**.

---

## 🧭 ¿Por qué importa / dónde encaja?

Es la mirada **moderna y de tendencia** de la materia: cómo evolucionó la infraestructura de red hacia lo **definido por software**. Conecta redes con **cloud, DevOps y Kubernetes**, temas centrales de la industria hoy. Muestra hacia dónde va todo lo anterior.

---

## 💡 La idea con una analogía

Antes, cada función de red era un **electrodoméstico dedicado**: una tostadora para tostar, una licuadora para licuar (un equipo por tarea). **NFV es la Thermomix**: un solo hardware genérico que, con **software distinto**, hace de tostadora, licuadora o lo que necesites. Ganás flexibilidad y ahorrás espacio/plata, a cambio de un poco más de complejidad para orquestar todo.

---

## 🗺️ La evolución hacia NFV (línea completa)

![Evolución de las redes: HW dedicado → cliente-servidor → IP → virtualización → SDN/NFV → Cloud/Edge](assets/10-evolucion-redes.svg)

> Cada paso es un **desacople**: primero el hardware se desacopla del proveedor único, después la aplicación se desacopla del hardware (VMs), después la infra se desacopla del cliente (cloud), y al final la **función de red** se desacopla de la caja física (NFV).

### Los 8 pasos que resumen la cursada (Volpi/Giorgi/Llasat)

1. **Redes basadas en HW propietario** (70-80): 1 caja física = 1 función. Redes **caras y rígidas**.
2. **Cliente / Servidor** (90): Ethernet + TCP/IP + LAN/WAN. Las apps migran a servidores conectados por IP.
3. **Consolidación de IP** (fin 90 - 2000): datos, voz, video y VPN sobre la **misma infra IP** (nodo de servicio multiservicio).
4. **Virtualización de servidores** (2000): un servidor físico corre **varias VMs**. Se prueba que **hardware y función se pueden separar**.
5. **Data Centers y redes virtuales**: aparecen **vSwitch, VLAN, VXLAN, vFirewall, vRouter, vLoad-balancer**.
6. **Separación Control / Data Plane**: cambia la forma de administrar los paquetes.
7. **SDN** (Software-Defined Networking): control por software, la red se **programa**.
8. **NFV** (Network Function Virtualization): las funciones de red **dejan de ser hardware** y pasan a ser software. Habilita **SDN + NFV + Cloud + Contenedores + Kubernetes + Network Automation + Cloud-Native**.

---

## 📊 Conceptos clave

### Las eras de la infraestructura

| Era | Idea | Aislamiento |
| --- | --- | --- |
| **Purpose-built** | Hardware específico por función | Físico (1 caja = 1 función) |
| **Virtualización (VMs)** | Varios SO sobre un mismo hardware vía **hipervisor** | A nivel de SO |
| **Nube** | Infraestructura elástica, bajo demanda; modelo **CapEx → OpEx** | Servicios gestionados |
| **Contenedores** | Empaquetar app + dependencias en unidades ligeras (**Docker**) | Por contenedor |
| **Cloud native** | Contenedores orquestados (**Kubernetes**, **OpenStack**) | Automático y escalable |

### Los tres "drivers" de la red (recap de la clase)

| Driver | Qué prioriza |
| --- | --- |
| **Voice driven** | Redes TDM tradicionales (telefonía) |
| **Data driven** | Redes IP |
| **Deterministic driven** | Plataformas basadas en software, **QoS predecible** (latencia, jitter, pérdidas bajo control) |

### VM vs. contenedor (la distinción clave)

- **VM**: incluye un **sistema operativo completo** → más pesada, más aislada.
- **Contenedor**: comparte el SO del host, solo empaqueta la app y sus dependencias → **más liviano y portable**.
- Beneficios de virtualizar: mejor uso del hardware, aislamiento de cargas, escalabilidad simplificada.

### Las tres "eras" según la cátedra

| Era | Idea | Foco |
| --- | --- | --- |
| **Era of Virtual Machines** | Eficiencia y aislamiento a nivel SO | Aprovechar mejor el hardware |
| **Era of Clouds & Microservices** | Infra oculta, plataformas orientadas al negocio | Servicios "listos para usar" |
| **Era of Applications / Services** | APIs, plataformas orientadas al desarrollador | La red **es** una plataforma |

> 🔑 **Nuevo paradigma:** la red deja de ser solamente **conectividad** y se convierte en una **plataforma de servicios** que genera valor para el negocio (APIs, microservicios, IA incorporada).

### 🎯 El factor tecnológico: los 4 pilares de una red escalable ("El mayor hito de las redes")
Pregunta tomada: *"Desarrolle los 4 hitos del factor tecnológico de la integración"*.

| Pilar | Qué significa |
| --- | --- |
| **1. Redes escalables** (mayor capacidad y ancho de banda) | Satisfacer la demanda de **cada vez más dispositivos conectados** y más servicios: data centers, salas de cómputo y *telco rooms* que necesitan conectividad eficiente |
| **2. Convergencia** | Los grandes fabricantes ofrecen **soluciones completas** que actúan en **distintas capas**: desde la infraestructura hasta las aplicaciones (switching, routing, inalámbrico) |
| **3. Seguridad de la información** | **Autenticación segura** de dispositivos, **administración de políticas** y **encriptación** de la información sensible |
| **4. Disponibilidad de red** | Soluciones con implementación, soporte y **resiliencia** flexibles: disponibilidad **mayor a 99,99%** |

### Purpose-built vs. software-based (concepto de virtualización)
| | **Purpose-built** (hardware específico) | **Software-based** (NFV) |
| --- | --- | --- |
| Estructura | **Una función = un equipo físico** (router Cisco, firewall Palo Alto) | **Varias funciones en el mismo hardware** |
| Hardware | Propietario | **Estándar (COTS)**: un *pool* de CPU, almacenamiento y red |
| Capa intermedia | — | **Capa de virtualización**: VM o contenedor (VMware, OpenStack, Kubernetes) |
| Funciones | Cajas físicas | **VNF** (*Virtual Network Functions*): vRouter, vFirewall, vLoad Balancer, vVPN, vIMS/vEPC/v5G |
| Resultado | Más costo, menos flexibilidad, escalabilidad limitada | Despliegue **rápido y escalable**, **automatización y orquestación**, menor costo |

> A las VNF las administra el marco **MANO** (*Management and Orchestration*), que la PPT de 2026 ya incluye: ver [MANO](#mano-quién-administra-las-vnf-).
>
> **SD-WAN** es una WAN definida por software, consecuencia directa de NFV/SDN.

### Tendencias: del cloud al edge
Cuanto más cerca del usuario se procesa, **menos latencia, más control y menos consumo**. Cuanto más cerca de la nube, **más escala, elasticidad y alcance global**.

```mermaid
flowchart LR
    A["Device Edge<br/>sensores, cámaras,<br/>dispositivos"] --- B["Customer Edge<br/>sucursales, IoT,<br/>SD-WAN"]
    B --- C["Far Edge<br/>sitios de radio,<br/>vRAN, MEC"]
    C --- D["Telco Cloud Edge<br/>DC regionales<br/>(5G, AR/VR)"]
    D --- E["Telco Cloud Core<br/>funciones de red<br/>(OSS/BSS)"]
    E --- F["Public / Private Cloud<br/>AWS, Azure,<br/>Google Cloud"]
```

- **Edge computing:** procesar **en el borde**, cerca de donde se generan los datos.
  - **Ejemplo:** un semáforo inteligente lee la patente y manda solo el texto, no la foto.
  - Gana **baja latencia** y **ahorro de ancho de banda**.
- **Fog computing:** capa **intermedia** entre el edge y la nube.

### El camino a la "Service Based Infrastructure"
**Purpose-built → Simplified → Virtualized → Orchestrated → Intelligent (service-based)**.

Cada paso suma algo:
- **Purpose-built:** eficiencia por la unión hardware + software.
- **Simplified:** infraestructura consolidada.
- **Virtualized:** flexibilidad y elasticidad.
- **Orchestrated:** automatización.
- **Intelligent:** la red ofrecida **como servicio**.

---

## 🆕 Ampliación 2026 (clase #16): NFV en la red del operador

La PPT de la clase #16 repasa lo anterior y lo lleva a la red de un operador: **cómo se gestiona** una red hecha de software.

### De la voz al software (recap)

| Etapa | Red | Lema |
| --- | --- | --- |
| **Voice driven** | **TDM**, redes de voz legacy | *De circuitos…* |
| **Data driven** | Redes de transporte, acceso y backbone sobre **IP, MPLS, Ethernet, 5G** | *…a paquetes…* |
| **Deterministic driven** | **Plataformas** de cómputo, almacenamiento y nube; virtualización, orquestación y automatización | *…a plataformas inteligentes* |

**Deterministic driven** quiere decir que el comportamiento de la red es **predecible**: latencia, *jitter* y pérdidas **bajo control** (QoS garantizada). Las decisiones de migrar, orquestar o aprovisionar las toman **políticas y modelos predefinidos**, así que el resultado es **consistente y repetible**.

### Del hardware dedicado a los contenedores en la nube

| Modelo | Pila (de abajo hacia arriba) | Comentario |
| --- | --- | --- |
| **Función dedicada** | Hardware → SO del host → entorno → aplicación | Metal desnudo, una función por equipo |
| **Máquinas virtuales** | Hardware → **hipervisor** → VM con **su propio SO** → app | Modelo heredado |
| **Contenedores en VM** | Hardware → hipervisor → SO → **contenedores** → apps | Modelo heredado |
| **Contenedores en la nube** | Hardware → **SO de nube** (host) → contenedores → apps | **Metal desnudo** otra vez, pero orquestado |

- **Kubernetes:** orquesta **contenedores**: despliegue, escalado y gestión automáticos.
- **OpenStack:** **sistema operativo de nube** de código abierto. Gestiona cómputo, almacenamiento y red; se usa como **IaaS**.
- **Microservicios:** la aplicación partida en componentes chicos y desacoplados. Los contenedores lo hicieron práctico (arrancan rápido y consumen poco).
- **Edge computing:** acercar el cómputo a donde se generan los datos. Sus desafíos son los **recursos limitados**, la **baja latencia** que se exige y la **conectividad intermitente**.

### Los tres planos de la red, más el de gestión 🔴

| Plano | Qué hace | Ejemplos |
| --- | --- | --- |
| **Gestión** | Cómo **operan** la red las personas y las herramientas | Interfaces de usuario, **CLI**, **API REST**, **SNMP** |
| **Control** | La **señalización** entre equipos: decide los caminos | **Distribuido** (OSPF, BGP) o **centralizado** (OpenFlow, OVSDB, es decir, SDN) |
| **Datos** | **Mueve** los paquetes de verdad | Tablas IP, IPv6, OVS-DP, **DPDK**, BPF, tablas de ruteo |

> Control y datos ya se habían visto (ruteo, guía 09). **NFV agrega la capa de gestión** como pieza central: con miles de funciones de software, sin gestión automatizada la red es inmanejable. **Hacia abajo, más ancho de banda** (el plano de datos es el que más tráfico mueve).

### Los servicios son el foco, no la red

1. **Modelar el servicio:** qué recursos necesita, cómo escala, de qué depende, qué políticas y **SLA** tiene.
2. **Ejecutarlo:** **automático** (el sistema decide cuándo, según la demanda) o **a pedido** (lo activa una persona o un flujo de trabajo).
3. **Pedírselo a la orquestación:** Kubernetes, Ansible u OpenStack Heat **asignan recursos, configuran la red, lanzan y escalan** para cumplir el modelo.

> 🔑 La automatización **no es una mejora opcional: es una necesidad**. "El **data center es el nuevo core** del operador."

### Las funciones de un operador que se virtualizan

| Función | Qué hace | Virtualizada |
| --- | --- | --- |
| **BNG** (*Broadband Network Gateway*) | Termina las sesiones de los suscriptores de Internet, **asigna IPs**, aplica **QoS y seguridad**, autentica y contabiliza | **vBNG** |
| **EPC** (*Evolved Packet Core*) | El **núcleo de la red 4G/LTE**: maneja todo el tráfico de datos y señalización entre los celulares y las redes externas | **vEPC** |
| **BBU** (*Baseband Unit*) | Procesa la señal digital de una estación base, junto con la RRU (ver la [guía 16](16%20-%20RAN%20-%20Redes%20de%20acceso%20por%20radio.md)) | **vDU / vCU** (v-RAN) |
| **Router**, firewall, DPI, balanceador | Ruteo y seguridad | **vRouter**, **vFW**, vLB… |

- **NFV es clave para 5G:** da la agilidad y la baja latencia que exige.
- Los estándares de redes móviles los define el **3GPP** (*3rd Generation Partnership Project*): 3G (UMTS), 4G (LTE) y 5G (NR, *New Radio*).

### MANO: quién administra las VNF 🔴

Con **miles de VNF** repartidas entre nube pública, privada y edge, la gestión manual es imposible. Se necesita automatizar el **aprovisionamiento**, el **escalado**, la **autosanación** (*self-healing*) y la optimización de recursos. Para eso, el **ETSI** definió **MANO** (*Management and Orchestration*):

| Pieza | Qué gestiona |
| --- | --- |
| **NFVO** (*NFV Orchestrator*) | El **ciclo de vida de los servicios** de red completos: coordina recursos y servicios |
| **VNFM** (*VNF Manager*) | El **ciclo de vida de cada VNF**: instanciarla, escalarla, monitorearla |
| **VIM** (*Virtual Infrastructure Manager*) | La **infraestructura** virtual: cómputo, almacenamiento y red (OpenStack, VMware, Kubernetes) |

**Se integra con:**
- **SDN**, para configurar rutas y políticas en forma dinámica;
- **OSS/BSS**, los sistemas operativos y comerciales del operador;
- **monitoreo y telemetría**, que alimentan al orquestador con datos en tiempo real.

> 🎯 **"Orquestación e IaaS" (final 01/07/26).** La **orquestación** automatiza el aprovisionamiento, el escalado y la conexión de las cargas: en NFV es el **NFVO** dentro de MANO. **IaaS** es recibir cómputo, almacenamiento y red **como servicio**, en lugar de comprar hardware (pasar de **CAPEX a OPEX**). **OpenStack** es un ejemplo de IaaS y cumple el rol de **VIM**.
>
> 🎯 **"NFV y su relación con SD-WAN" (final 06/07/26).** SD-WAN es una WAN cuyo ruteo y políticas se manejan **por software** desde un controlador, sobre varios enlaces (MPLS, Internet, 4G). Es una **aplicación directa** de NFV (funciones de red como software: vRouter, vFirewall) y de SDN (control centralizado).

### Edge, fog y cloud con NFV 🔴

| Nivel | Cuántos | Qué hace |
| --- | --- | --- |
| **Cloud** | Grandes data centers | Aplicaciones globales, **analítica e IA**, **orquestación NFV**, almacenamiento masivo |
| **Fog** | Millones de nodos (sitios regionales, **MEC**) | **VNF distribuidas**, procesamiento de baja latencia, **agrega y filtra** datos antes de subirlos |
| **Edge** | Miles de millones de dispositivos | Dispositivos y gateways IoT: adquisición de datos, **procesamiento en tiempo real**, control local |

- **Edge computing:** procesar **en el dispositivo o al lado**. Para lo **crítico en tiempo real** (seguridad industrial, control de máquinas), donde unos milisegundos importan.
- **Fog computing:** una **capa intermedia** (gateways o servidores locales) que **junta datos de muchos sensores** antes de mandarlos a la nube. Ahorra ancho de banda y **sigue funcionando** si se corta la conexión.

**Qué aporta NFV a IoT:**
1. **Despliegue ágil:** funciones de red nuevas sin instalar hardware.
2. **Escalabilidad dinámica** ante picos (sensores mandando datos en masa).
3. **Segmentación (*slicing*)** para aislar tipos de dispositivos.
4. **Procesamiento local** (edge) antes de ir a la nube.
5. **Menos CAPEX y OPEX.**

Ejemplos de VNF para IoT: **vFirewall**, vRouter/vSwitch, **vIDS/vIPS** y vLoad Balancer.

### Próximos pasos: hacia redes autónomas

- Más **automatización y orquestación**.
- **De VNF a CNF** (*Cloud-native Network Functions*): funciones de red en **contenedores** en lugar de VMs.
- Integración con **cloud y edge**.
- **IA en la operación:** el NFVO, el VNFM y el VIM "con IA" predicen fallas, detectan anomalías y escalan solos (**AIOps**, *intent-based networking*).
- Redes **autónomas y programables**.

---

## ❓ Preguntas para autoevaluarte

1. ¿Qué propone **NFV** frente al hardware de red dedicado?
2. Ordená la evolución: contenedores, VMs, hardware dedicado, cloud native.
3. ¿Qué diferencia hay entre una **VM** y un **contenedor**?
4. ¿Qué significa el cambio de modelo **CapEx → OpEx** que trajo la nube?
5. ¿Qué es **Kubernetes** y qué rol cumple en la era cloud native?
6. ¿Qué prioriza un enfoque **deterministic driven** (pista: QoS)?
7. 🎯 Desarrollá los **4 pilares** del factor tecnológico (escalabilidad, convergencia, seguridad, disponibilidad).
8. Compará el modelo **purpose-built** con el **software-based**. ¿Qué es una **VNF**? Dá tres ejemplos.
9. ¿Qué es el **edge computing** y por qué baja la latencia? ¿En qué se diferencia del **fog**?
10. Nombrá los **planos de gestión, control y datos** con un ejemplo de cada uno. ¿Por qué NFV pone el foco en la gestión?
11. ¿Qué es **MANO**? ¿Qué hacen el **NFVO**, el **VNFM** y el **VIM**?
12. 🎯 *(Final 01/07/26)* Explicá **orquestación** e **IaaS**.
13. 🎯 *(Final 06/07/26)* Explicá **NFV** y su relación con **SD-WAN**.
14. ¿Qué son un **BNG** y un **EPC**? ¿Qué gana un operador al virtualizarlos?
15. ¿Qué diferencia hay entre una **VNF** y una **CNF**?

---

## 📌 Qué prestar atención en la clase

- El hilo **hardware dedicado → VMs → nube → contenedores → orquestación**.
- La distinción **VM vs. contenedor** (peso, aislamiento) — suele tomarse.
- Cómo NFV se apoya en **hardware genérico (COTS)** y software.
- Los nombres de herramientas (**Docker, Kubernetes, OpenStack**): saber qué es cada una a grandes rasgos.

---

<sub>⚙️ Guía basada en la PPT 10 de la cátedra (Volpi / Giorgi / Llasat, versión 2026 — "El Factor Tecnológico en la Evolución de las Redes") y en la PPT de la clase #16 de 2026, *NFV – Virtualización de Funciones de Red* (guardada como `10b`), incluidas sus infografías. Enriquecida con los 8 pasos de la línea evolutiva y las tres eras (VMs / Clouds / Apps). Las preguntas de final salen de la recopilación de finales de 1C 2026.</sub>
