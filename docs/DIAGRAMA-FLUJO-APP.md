# Diagrama de flujo — Safe Location Logger (Expo Router)

Texto en **español**; nombres técnicos (**hooks**, **screens**, **API**, etc.) se dejan en inglés como en el código.

---

## 1. Vista general: navegación (tabs)

```mermaid
flowchart LR
  subgraph app["Expo Router — (tabs)"]
    H["index.tsx\nHome"]
    HI["history.tsx\nHistory"]
    A["about.tsx\nAbout"]
  end
  H --> HI
  HI --> A
```



```mermaid
flowchart TB
  U([Usuario]) --> TB[Tab bar]
  TB -->|Home| HOME["HomeTab\nuseLocations, getLocation,\nsaveLocation"]
  TB -->|History| HIST["HistoryTab\nuseLocations,\nAddressCard"]
  TB -->|About| ABOUT["PresentationScreen\nrouter.navigate"]
  HOME -->|router.navigate| HIST
```



---

## 2. Flujo principal: obtener ubicación y guardar (Home)

```mermaid
flowchart TD
  START([Tap: Get Current Location]) --> PERM{¿Permiso\nde ubicación?}
  PERM -->|no| ERR[Mostrar error en UI]
  PERM -->|sí| GPS[expo-location:\ngetCurrentPositionAsync\n+ timeout 15s]

  GPS -->|error| ERR2[setError + fin]
  GPS -->|lat, lon| PROX{¿Hay ubicaciones\nunsafe en lista\na ≤ 100 m?}

  PROX -->|sí| ALERT[Alert: unsafe nearby]
  PROX -->|no| PREVIEW
  ALERT --> PREVIEW[setCurrent:\ncoords + Looking up…]

  PREVIEW --> GEO[resolveAddress lat, lon]
  GEO --> API{fetch POST\nExpress API\n+ JWT\n5s timeout}
  API -->|ok + address| OK[address desde backend]
  API -->|fallo| REV[Location.reverseGeocodeAsync\nfallback dispositivo]
  REV --> ADDR[address final]
  OK --> ADDR
  ADDR --> UI[setCurrent con address]

  UI --> WAIT{Usuario:\nSave to History?}
  WAIT -->|sí| ADD[useLocations.add\nlabel + type]
  ADD --> PERSIST[(AsyncStorage)]
  WAIT -->|Discard| CLEAR[setCurrent null]

  ERR --> FIN([Fin])
  ERR2 --> FIN
  CLEAR --> FIN
  PERSIST --> FIN
```



---

## 3. Hook `useLocations`: datos y CRUD

```mermaid
flowchart LR
  subgraph hook["useLocations()"]
    S[(useState\nlocations)]
    L[load]
    P[persist]
    A[add]
    R[remove]
    UL[updateLabel]
    UT[updateType]
  end

  FE[useFocusEffect] --> L
  L --> AS[(AsyncStorage\nlocation_history)]
  AS --> L
  A --> P
  R --> P
  UL --> P
  UT --> P
  P --> AS
  P --> S
```



```mermaid
flowchart TD
  ADD_FN[add entry] --> NEW["nuevo LocationEntry\nid + savedAt"]
  NEW --> PERSIST[persist lista]
  PERSIST --> STORAGE[(AsyncStorage.setItem)]

  LOAD[load] --> GET[AsyncStorage.getItem]
  GET --> MIG{¿Entradas\nsin type?}
  MIG -->|sí| MIGRATE["map: type = safe"]
  MIG -->|no| SET[setLocations]
  MIGRATE --> SET
```



---

## 4. Pantalla History: lectura y actualización

```mermaid
flowchart TD
  OPEN([Usuario abre tab History]) --> FOCUS[useFocusEffect → load]
  FOCUS --> LIST[locations.map → AddressCard]

  LIST --> E{Acción}
  E -->|Edit label + Save| UL[updateLabel]
  E -->|tipo pill| UT[updateType]
  E -->|Delete| RM[remove]
  E -->|Open in Maps| MAP[Linking → Google Maps URL]

  UL --> P[persist]
  UT --> P
  RM --> P
  P --> AS[(AsyncStorage)]
```



---

## 5. Funciones auxiliares en Home (sin hook)

```mermaid
flowchart LR
  subgraph helpers["index.tsx"]
    HAV[Haversine\ngetDistanceMeters]
    RES[resolveAddress]
  end

  LOC[locations filtradas\nunsafe] --> HAV
  HAV --> CMP{≤ 100 m?}

  RES --> FETCH[fetch API]
  RES --> GEO[reverseGeocodeAsync]
```



---

## 6. Componentes reutilizados (quién usa a quién)

```mermaid
flowchart TB
  HOME[HomeTab] --> LB[LocationButton]
  HOME --> LD[LocationDisplay]
  HOME --> PC[PinnedCard]
  HOME --> UL[useLocations]

  HIST[HistoryTab] --> AC[AddressCard]
  HIST --> UL2[useLocations]
  AC --> LD2[LocationDisplay]

  ABOUT[PresentationScreen] --> ROUTER[useRouter]

  UT[useTheme] -.-> HOME
  UT -.-> HIST
  UT -.-> ABOUT
  UT -.-> LB
  UT -.-> LD
  UT -.-> PC
  UT -.-> AC
```



---

## Cómo visualizar estos diagramas

1. Copia un bloque `mermaid` completo (desde mermaid hasta ).
2. Pégalo en [https://mermaid.live](https://mermaid.live) → **Export** como PNG/SVG.
3. O en GitHub/GitLab: el mismo Markdown se renderiza solo si el repo soporta Mermaid.

---

## Prompt opcional para otra IA (imagen o diagrama estilizado)

Puedes pegar esto en ChatGPT, Claude, etc., si quieres **una sola imagen** tipo póster o infografía:

> Crea un **diagrama de flujo vertical** (estilo académico, limpio, fondo blanco o crema) para una app móvil **React Native + Expo Router** llamada conceptually "Safe Location Logger".  
> **Flujo en español:** el usuario abre la app → pestaña Home → pide permiso de ubicación → obtiene GPS → opcionalmente alerta de proximidad a zona "unsafe" → resuelve dirección vía API Express (JWT) o fallback `reverseGeocode` en el dispositivo → el usuario elige tipo (safe / unsafe / favorite) y guarda → datos van a **AsyncStorage** mediante el hook `useLocations`.  
> Segunda rama: pestaña **History** lista tarjetas con CRUD y abrir mapas. Tercera: pestaña **About**.  
> Mantén en **inglés** los términos: `expo-location`, `AsyncStorage`, `useFocusEffect`, `fetch`, `Linking`, nombres de archivos `index.tsx`, `history.tsx`, `about.tsx`.  
> Sin código, solo cajas y flechas legibles.

---

*Documento generado para el proyecto en `locationApp/` — ajusta textos si cambias el flujo en código.*