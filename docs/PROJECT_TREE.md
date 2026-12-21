# IncidentHub — Project Directory Tree

```mermaid
flowchart TD
    A["IncidentHub"] --> B["client"]
    A --> C["server"]
    A --> D["docs"]
    A --> E["README.md"]

    B --> F["src"]
    B --> G["package.json"]

    F --> H["components"]
    F --> I["pages"]
    F --> J["services"]
    F --> K["App.jsx"]

    C --> L["src"]
    C --> M["package.json"]

    L --> N["config"]
    L --> O["controllers"]
    L --> P["models"]
    L --> Q["routes"]
    L --> R["middleware"]
    L --> S["server.js"]

    D --> T["ARCHITECTURE.md"]
```
