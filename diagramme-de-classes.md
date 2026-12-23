# Diagramme de classes - itunes-top10

Architecture en couches : Contrôleur -> Service -> Registre -> Fournisseurs.

```mermaid
classDiagram
    direction LR

    class Server {
        <<module serveur.js>>
        +port: number = 8080
        +createServer(request, response)
        -serveFichiersPublics(path, response)
    }

    class SongsController {
        <<module>>
        +handleSongs(request, response) Promise~void~
    }

    class SongsService {
        <<module>>
        -defaultProviderId: string = "itunes"
        +selectProvider(id) Fournisseur
    }

    class RegistreProviders {
        <<module>>
        -providers: Map~string, Fournisseur~
        +getProvider(id) Fournisseur
    }

    class Fournisseur {
        <<interface>>
        +name: string
        +getSongs() Promise~Chanson[]~
    }

    class ItunesProvider {
        <<module>>
        +name: string = "iTunes"
        +getSongs() Promise~Chanson[]~
        -itunesFeedUrl: string
        -coverUrl(song) string
        -songUrl(song) string
    }

    class AudiusProvider {
        <<module>>
        +name: string = "Audius"
        +getSongs() Promise~Chanson[]~
        -audiusFeedUrl: string
    }

    class Chanson {
        <<type>>
        +rank: number
        +title: string
        +artist: string
        +image: string
        +url: string
    }

    class ReponseClassement {
        <<type>>
        +songs: Chanson[]
    }

    class FetchJson {
        <<module>>
        +fetchJson(url) Promise~any~
    }

    class JsonResponse {
        <<module>>
        +sendJson(response, status, body) void
    }

    class SharedHelpers {
        <<module>>
        +webUrl(value) string
    }

    class AppNavigateur {
        <<module navigateur>>
        +loadSongs() Promise~void~
        +songCard(song) HTMLLIElement
    }

    Server --> SongsController : délègue GET /api/songs
    SongsController --> SongsService : selectProvider(id)
    SongsController --> JsonResponse : sendJson(...)
    SongsService --> RegistreProviders : getProvider(id)
    RegistreProviders o-- Fournisseur : contient 2
    ItunesProvider ..|> Fournisseur : implémente
    AudiusProvider ..|> Fournisseur : implémente
    ItunesProvider --> FetchJson : utilise
    AudiusProvider --> FetchJson : utilise
    ItunesProvider --> SharedHelpers : webUrl()
    AudiusProvider --> SharedHelpers : webUrl()
    Fournisseur ..> Chanson : produit
    SongsController ..> ReponseClassement : renvoie
    AppNavigateur ..> ReponseClassement : lit
    AppNavigateur ..> Chanson : affiche
```

## Fichiers correspondants

| Élément du diagramme | Fichier |
| --- | --- |
| `Server` | `server.js` |
| `SongsController` | `src/controller/songsController.js` |
| `SongsService` | `src/service/songsService.js` |
| `RegistreProviders` | `src/providers/index.js` |
| `ItunesProvider` | `src/providers/itunesProvider.js` |
| `AudiusProvider` | `src/providers/audiusProvider.js` |
| `SharedHelpers` | `src/providers/shared.js` |
| `FetchJson` | `src/http/fetchJson.js` |
| `JsonResponse` | `src/http/json.js` |
| `AppNavigateur` | `public/app.js` |
