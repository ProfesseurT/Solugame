---
paths:
  - "src/brevo.js"
---

# `src/brevo.js`

La fenêtre Brevo dans le navigateur du portable (mission 4 ; le nom écrit, pas le logo) : l'invitation par email (le modèle, l'aperçu au prénom, la mention de la loi Évin, la désinscription), le SMS (STOP), les automatisations (les deux relances par mail), le merci. `data-a` : `bv-*`.

Le nombre de SMS d'un message (`nSms` : l'alphabet GSM, 160 puis 153 caractères ; un caractère hors de l'alphabet, 70 puis 67) ; le SMS porte la mention sanitaire (2 SMS par contact, 492 pour 246 contacts) ; le merci va aux clients passés en caisse dont on a l'adresse e-mail (« Remercier les clients »).

(24/12/2026) L'expéditeur, l'objet, le pied de l'e-mail, le SMS et le merci portent le nom du joueur (textes.js, outils.js `domaine`) ; le SMS reste dans l'alphabet GSM (`D.sms`), son compte est toujours celui de `nSms`.
