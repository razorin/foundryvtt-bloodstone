# Bloodstone — Sistema para Foundry VTT (v14)

> *«Nacimos envueltos en oscuridad, cubiertos de sangre. Pero la luz nos tocó y ahora nuestros ojos están abiertos. La cacería es nuestro camino, la cacería es nuestro propósito.»*

Sistema nativo para **Foundry VTT v13 / v14** que adapta **[Bloodstone](https://matteosciutteri.itch.io/bloodstone)**, el juego de rol de acción y terror gótico *Forged in the Dark* de **Matteo Sciutteri** (editado en español por **The Hills Press**), con una maquetación inspirada en la estética victoriana oscura de *Bloodborne*.

---

## Instalación rápida en Foundry VTT

1. Abre **Foundry VTT** y ve a la pestaña **Sistemas de Juego** (*Game Systems*).
2. Pulsa en **Instalar Sistema** (*Install System*).
3. En el campo **URL de Manifiesto** (*Manifest URL*), pega el siguiente enlace:

```text
https://github.com/razorin/foundryvtt-bloodstone/releases/latest/download/system.json
```

4. Pulsa **Instalar** y crea un nuevo mundo seleccionando el sistema **Bloodstone**.

### Instalación manual (alternativa)
1. Descarga el archivo `bloodstone.zip` desde la sección de [Releases](https://github.com/razorin/foundryvtt-bloodstone/releases/latest).
2. Descomprime su contenido dentro de `Data/systems/bloodstone/` en tu carpeta de datos de Foundry VTT.
3. Reinicia Foundry VTT.

---

## Características principales

### Hoja del Cazador (`ActorSheetV2` nativa)
- **Cabecera fija siempre visible**: retrato, nombre, ranuras arrastrables de **Origen** y **Recuerdo** (que calcula automáticamente los atributos base conservando las mejoras del Taller) y contadores vitales de **Sangre** (5), **Aguante** (3, con acceso rápido a *Resistir* y *Reponer Aguante*) y **Lucidez** (4).
- **Pestaña Cacería**: atributos (*Destreza*, *Ingenio*, *Voluntad*), Arma con Truco (*Forma Base* / *Forma Alternativa*), Arma de Fuego (*Bloquear* / *Aturdir* / *Recargar* y balas), Atuendo (armadura común y especial) y Bandolera rápida con sus 4 cargas compartidas.
- **Pestaña Inventario**: arsenal completo con botón *Equipar/Equipado*, gestión de consumibles, herramientas permanentes e inventario personal con usos opcionales y carga de equipo inicial en 1 clic.
- **Pestaña Acciones y Taller**: acceso interactivo a **El Taller** (*Rezar ante la Tumba del Primer Cazador*, *Reparar equipo*, *Reponer recursos* y *Altar de las Runas Antiguas*) y a las **Acciones Especiales** (*Resistir*, *Ayudar*, *Invocar espíritus*, *Perseverar*, *Preparar*, *Proteger*).
- **Pestaña Notas**: *El Juramento de los Cazadores* y editores enriquecidos (`ProseMirror`) para notas de la cacería y trasfondo.
- **Control manual en todo momento**: todos los contadores e iconos SVG (gotas, rombos, triángulos, escudos, hexágono, balas y bolsas de bandolera) pueden ajustarse con un clic directo en cualquier momento.

### Ítems normalizados y arrastrables
Todos los elementos del cazador son documentos `Item` independientes que pueden arrastrarse a la ficha, duplicarse o personalizarse para crear contenido propio:
- **Origen** (`origen`): habilidad única y bono automático de recarga (ej. *Descendiente de la nobleza*: `+1d`).
- **Recuerdo** (`recuerdo`): define los puntos base de Destreza, Ingenio y Voluntad.
- **Atuendo** (`atuendo`): casillas de armadura común, armadura especial, habilidad especial y bono automático opcional de atributo (*Estudiante*, *Noble*).
- **Arma con Truco** (`armaTruco`): nombre y coste de Aguante de Forma Base y Forma Alternativa, rasgo especial e imbuir con Sangre.
- **Arma de Fuego** (`armaFuego`): umbrales de Bloqueo y Aturdir, coste en balas y cargador.
- **Objeto** (`objeto`): consumibles de Bandolera (incluyendo automatizaciones como *Vial de sangre* `+2 Sangre` o *Bala de plata*), herramientas permanentes (*Campana espiritual*, *Piedra de sangre*) y objetos de inventario personalizado con usos propios.

### Motor de dados y tarjetas de chat
- Implementa las reglas **Forged in the Dark** de Bloodstone: regla de 0 dados o menos (`2d6` quédate el menor), críticos (`6s`), selección libre de atributo en todas las tiradas de acción y arma con truco, descuento automático de Aguante/Sangre/Balas/Bandolera y campo **Modificador** en todos los diálogos.
- **Resistencia**: lanza automáticamente todo el Aguante disponible, repone el Aguante tras resistir y recupera `+1 Sangre` en resultado *Perfecto* (`6s`).
- Tarjetas de chat góticas con desglose completo de la reserva de dados, dados coloreados por resultado y texto narrativo oficial.

### Compendios oficiales en español incluidos
El sistema incluye 6 compendios listos para arrastrar agrupados bajo **Bloodstone — Catálogo del Cazador**:
- **Orígenes** (5)
- **Recuerdos** (3)
- **Atuendos** (6)
- **Armas con Truco** (3)
- **Armas de Fuego** (3)
- **Bandolera y Equipo** (12: 6 consumibles + 6 herramientas permanentes)

---

## Desarrollo y pruebas

```bash
# Compilar los 6 compendios LevelDB a partir de src/packs/*.json
node tools/build-packs.mjs

# Ejecutar la suite de verificación automática
node --test tests/bloodstone-verify.test.mjs
```

---

## Créditos y licencia

- **Bloodstone** es un juego de rol creado por **Matteo Sciutteri** ([matteosciutteri.itch.io](https://matteosciutteri.itch.io)) bajo licencia **CC BY-NC-SA 4.0**.
- Edición en español publicada por **The Hills Press**.
- Basado en **Blades in the Dark**, obra de **John Harper** (One Seven Design) bajo licencia CC BY 3.0.
- Este sistema para Foundry VTT se distribuye bajo licencia [CC BY-NC-SA 4.0](LICENSE).
