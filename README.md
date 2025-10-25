# Liquicity - API Project v2
<img src="./resources/Liquicity_Logo.png" align="right" width="200px">

## Over het project
Dit project is een vervolg op een eerder API project en breidt de functionaliteit uit met gebruikers en beveiliging d.m.v. tokens. Het thema is gebaseerd op het music label <a href="https://liquicity.com/">Liquicity</a>, met <a href="https://liquicity.com/artists/">Artists</a>, <a href="https://liquicity.com/releases/">Tracks</a> en users. Zowel de backend (API) als een front-end applicatie maken deel uit van dit project.  

Tijdens dit project heb ik gewerkt met token-based authenticatie, backend development, database koppelingen, logging en API testing.  

Dit project maakt gebruik van de volgende onderdelen:  

- Node.js + Express (backend / API)
- MongoDB (database)
- JSON data (artists & tracks)
- HTML front-end applicatie
- Log4js (logging)
- Supertest + Chai (API testing)

## API Endpoints  
### Query parameters  
API requests filteren of sorteren:  
- sort: `sort={field}`, sorteert de resultaten op een specifiek veld  
- skip: `skip={amount}`, slaat een aantal records over  
- limit: `limit={amount}`, beperkt het aantal opgehaalde records  
- name: `name={value}`, zoekt naar records met de opgegeven naam  
- title: `title={value}`, zoekt naar records met de opgegeven titel  

#### **Tracks**  
<details>

<summary>GET requests (Read)</summary>

```
"../api/tracks" 
(sort, skip, limit, title) Returns all Tracks.  
"title={title}" returns tracks with a title where the given title parameter is included.

"../api/tracks/{id}"
Returns specific Track with given id as parameter.

"../api/artists/{id}/tracks"
(sort, skip, limit, title) Returns all Tracks related to a specific Artist. Available: sorting, skipping, limiting.  
"title={title}" returns tracks with a title where the given title parameter is included.
```

</details>

<details>

<summary>POST requests (Create, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/tracks" 
Posts a Track into the Database with given JSON string information.
```

</details>

<details>

<summary>PATCH requests (Update, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/tracks/{id}"
Patches/Updates a specific Track that exists in the Database "Liquicity" and collection with updated given JSON string information.
```

</details>

<details>

<summary>DESTROY requests (Delete, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/tracks"
Destroys/Deletes all Tracks from the collection "Tracks" of the "Liquicity" Database.

"../api/tracks/{id}"
Destroys/Deletes a specific Track from the collection "Tracks" of the "Liquicity" Database.

"../api/artists/{id}/tracks"
Destroys/Deletes all Tracks of a specific Artist given, out of the collection "Tracks" in the "Liquicity" Database.
```

</details>

#### **Artists**  

<details>

<summary>GET requests (Read)</summary>

```
"../api/artists"
(sort, skip, limit, name) Returns all Artists. 

"../api/artists/{id}"
Returns specific Artist with given ID.

"../api/tracks/{id}/artists"
(sort, skip, limit, name) Returns all Artists related to a specific Track.
```

</details>

<details>

<summary>POST requests (Create, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/artists"
Posts an Artist into the Database with given JSON string information.
```

</details>

<details>

<summary>PATCH requests (Update, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/artists/{id}"
Patches/Updates a specific Artist that exists in the Database "Liquicity" and collection with updated given JSON string information.
```

</details>

<details>

<summary>DESTROY requests (Delete, requires login)</summary>  

Requires Account/Login for Authentication/Access token.
```
"../api/artists"
Destroys/Deletes all Artists from the collection "Artists" from the Database "Liquicity".
```

</details>

#### **Users**  
```
"../api/register"
Allows the User to register, using Name, E-mail and Password.

"../api/login"
Allows the User to login using their E-mail & Password and returns an Authorization/Access Token for the User to use.
```

**Voorbeelden**  
Alle tracks, gesorteerd op titel, skip de eerste 10, limiet 15:  
```
http://localhost:8081/api/tracks?sort=title&skip=10&limit=15
```

Alle tracks van een specifieke artiest, gesorteerd op duur, skip 5, limiet 30:  
```
http://localhost:8081/api/artists/{id}/tracks?sort=duration&skip=5&limit=30
```

## Commando's
#### Starten / Testen API  
- `node apiLiquicity.js`, API starten  
- `node supertesting.js`, start tests

#### Setup / Installatie  
- `npm install express`  
- `npm install mongodb@4.13`  
- `npm install cors`  
- `npm install supertest`  
- `npm install chai`  
- Start MongoDB Compass en verbind via `mongodb://localhost:8081/`
- Maak een database aan genaamd liquicity
- Importeer `JSON_files/artists.json` en `JSON_files/tracks.json` in de juiste collecties

## Benodigdheden  
- [Node.js](https://nodejs.org/) (LTS)  
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)  