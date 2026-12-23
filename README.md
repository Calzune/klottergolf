# Klottergolf

Ett tokigt golfspel på svenska för en till fyra kompisar, direkt i mobilens webbläsare. Inget konto behövs.

**Spela:** https://calzune.github.io/klottergolf/

- 108 hinderbanor i 12 världar, turnering, dagens hål och massor att låsa upp
- Spela med kompisar: en startar ett nytt spel och får en kod, de andra skriver in koden eller öppnar länken

## Teknik

Ren JavaScript utan byggsteg. `core.js` är fysik och banor, `gear.js` samlingen, `draw.js` grafiken, `net.js` kopplingen mellan mobilerna och `game.js` själva spelet. Mobilerna pratar direkt med varandra med WebRTC via [PeerJS](https://peerjs.com) (MIT, se `peerjs.LICENSE`). Testerna ligger i `test/`.

Vid en ändring: byt `?v=` i `index.html` så att alla får den nya versionen.

I lobbyn väljer ni regler tillsammans: spelsätt, bollkrockar, händelser, lag, specialslag, antal banor och väntetid. I Banbyggaren (`Core.custom`) blir en bana en kort kod, till exempel `cwHK`, som delas med `?b=cwHK.Namn`.
