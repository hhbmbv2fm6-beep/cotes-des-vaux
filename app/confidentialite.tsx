// Politique de confidentialité, lisible dans l'appli (même texte que docs/politique-confidentialite.html).
// Accessible sans être connecté (depuis l'inscription) comme une fois connecté (Mon profil).
import { Linking, Text, View } from "react-native";
import { C, Carte, Ecran, F, s } from "../src/components/ui";
import { INFOS_CONFIDENTIALITE as I } from "../src/data/confidentialite";

const aCompleter = (v: string | null, quoi: string) => v ?? `[${quoi} à compléter]`;

const Titre = ({ children }: { children: string }) => (
  <Text style={{ fontFamily: F.gras, fontSize: 18, color: C.lichen, textTransform: "uppercase", letterSpacing: 0.8, marginTop: 22, marginBottom: 6 }}>{children}</Text>
);
const Para = ({ children }: { children: React.ReactNode }) => <Text style={{ color: C.texte, fontSize: 15, lineHeight: 22, marginBottom: 8 }}>{children}</Text>;
const Puce = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: "row", gap: 8, marginBottom: 5 }}>
    <Text style={{ color: C.lichen, fontSize: 15, lineHeight: 22 }}>•</Text>
    <Text style={{ color: C.texte, fontSize: 15, lineHeight: 22, flex: 1 }}>{children}</Text>
  </View>
);
const G = ({ children }: { children: React.ReactNode }) => <Text style={{ fontWeight: "700" }}>{children}</Text>;
/** Ligne « donnée → usage (base légale) ». */
const Donnee = ({ nom, usage, base }: { nom: string; usage: string; base: string }) => (
  <View style={{ borderBottomWidth: 1, borderBottomColor: C.ligne, paddingVertical: 8 }}>
    <Text style={{ color: C.lichen, fontWeight: "700", fontSize: 15 }}>{nom}</Text>
    <Text style={{ color: C.texte, fontSize: 14, lineHeight: 20 }}>{usage}</Text>
    <Text style={[s.petit, { marginTop: 2 }]}>{base}</Text>
  </View>
);

export default function Confidentialite() {
  return (
    <Ecran titre="Confidentialité">
      <Text style={s.petit}>Dernière mise à jour : {I.miseAJour}</Text>

      <Carte bord={C.lichen} style={{ marginTop: 12 }}>
        <Text style={{ fontFamily: F.noir, fontSize: 16, color: C.texte, marginBottom: 6 }}>En bref</Text>
        <Puce>Votre <G>position GPS reste sur votre téléphone</G> : elle sert seulement à détecter les côtes et les parcours, et n'est jamais envoyée ni enregistrée sur nos serveurs.</Puce>
        <Puce>Seuls vos <G>chronos</G> (côte ou parcours, temps, date) et les informations de votre compte sont enregistrés.</Puce>
        <Puce>Les autres traileurs voient votre <G>pseudo</G>, votre sexe et vos chronos ; jamais vos nom, prénom ni e-mail.</Puce>
        <Puce>Pas de publicité ciblée, pas de revente de données, pas de traceur publicitaire.</Puce>
        <Puce>Vous pouvez <G>supprimer votre compte et toutes vos données</G> à tout moment depuis « Mon profil ».</Puce>
      </Carte>

      <Titre>1. Responsable</Titre>
      <Para>
        L'application « Les côtes des Vaux » est éditée par {aCompleter(I.responsable, "nom du responsable")}, responsable du traitement
        de vos données personnelles au sens du Règlement général sur la protection des données (RGPD).
      </Para>
      <Para>Contact pour toute question sur vos données : {aCompleter(I.contact, "e-mail de contact")}</Para>

      <Titre>2. Données collectées</Titre>
      <Donnee nom="Adresse e-mail et mot de passe" usage="Créer et sécuriser votre compte, vous connecter, valider votre adresse, changer votre mot de passe. Le mot de passe est chiffré : personne ne peut le lire." base="Exécution du service" />
      <Donnee nom="Prénom et nom" usage="Identifier votre compte. Jamais affichés aux autres utilisateurs." base="Exécution du service" />
      <Donnee nom="Pseudo et sexe" usage="Vous représenter dans les classements (dont hommes / femmes), la communauté et les groupes d'amis." base="Exécution du service" />
      <Donnee nom="Chronos" usage="Numéro de la côte ou du parcours, temps, date et heure : vos perfs, records, points, médailles et classements." base="Exécution du service" />
      <Donnee nom="Mon groupe" usage="Les traileurs que vous suivez, pour afficher leurs chronos." base="Exécution du service" />
      <Donnee nom="Abonnement (light ou Premium)" usage="Donner accès aux fonctions Premium." base="Exécution du service" />
      <Donnee nom="Données techniques de connexion" usage="Date de dernière connexion, adresse IP dans les journaux du serveur : sécurité et lutte contre les abus." base="Intérêt légitime" />

      <Titre>3. Votre position GPS</Titre>
      <Para>
        L'appli utilise la position de votre téléphone pour détecter le départ et l'arrivée des côtes et des parcours, vous chronométrer
        et vous annoncer la pente. Avec votre accord, elle peut continuer écran éteint pendant l'enregistrement.
      </Para>
      <Para>
        <G>Votre position est traitée uniquement sur votre téléphone</G> : elle n'est ni envoyée, ni enregistrée sur nos serveurs, ni partagée.
        Vous pouvez retirer l'accès à la position dans les réglages du téléphone ; la détection ne fonctionnera alors plus.
        Les cartes utilisent le service de cartographie du téléphone (Apple Plans ou Google Maps).
      </Para>

      <Titre>4. Qui voit quoi</Titre>
      <Puce>Les autres utilisateurs voient votre pseudo, votre sexe et vos chronos (classements Premium, groupes d'amis).</Puce>
      <Puce>Vos nom, prénom et e-mail ne sont jamais montrés aux autres utilisateurs.</Puce>
      <Puce>L'éditeur peut accéder aux données pour faire fonctionner le service (activer un abonnement, répondre à une demande).</Puce>

      <Titre>5. Prestataires</Titre>
      <Para>Vos données ne sont jamais vendues ni utilisées pour de la publicité. Elles passent seulement par :</Para>
      <Puce><G>Supabase</G> : hébergement de la base de données et des comptes (région : {aCompleter(I.regionSupabase, "région")}).</Puce>
      <Puce><G>Apple iCloud Mail</G> : envoi des e-mails de validation et de mot de passe.</Puce>
      <Puce><G>Expo</G> : distribution des mises à jour de l'appli (données techniques de l'appareil uniquement).</Puce>
      <Para>
        Certains prestataires peuvent être situés hors de l'Union européenne ; ces transferts sont encadrés par les garanties du RGPD.
        Les partenaires présentés dans l'appli sont de simples liens : aucune donnée ne leur est transmise.
      </Para>

      <Titre>6. Durée de conservation</Titre>
      <Puce>Compte et chronos : tant que votre compte existe.</Puce>
      <Puce>Suppression du compte : toutes vos données sont effacées immédiatement et définitivement.</Puce>
      <Puce>Journaux techniques : {I.dureeJournaux} au plus.</Puce>
      <Puce>Compte jamais validé par e-mail : supprimé au bout de {I.dureeComptesNonValides}.</Puce>

      <Titre>7. Vos droits</Titre>
      <Puce><G>Accès et rectification</G> : dans « Mon profil ».</Puce>
      <Puce><G>Effacement</G> : « Mon profil » › « Supprimer mon compte ».</Puce>
      <Puce><G>Portabilité, opposition, limitation</G> : sur demande à l'adresse de contact.</Puce>
      <Puce><G>Localisation</G> : retrait du consentement à tout moment dans les réglages du téléphone.</Puce>
      <Para>
        Réponse sous un mois. Réclamation possible auprès de la CNIL :{" "}
        <Text style={{ color: C.lichen, textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://www.cnil.fr/fr/plaintes")}>www.cnil.fr/fr/plaintes</Text>
      </Para>

      <Titre>8. Sécurité</Titre>
      <Para>Échanges chiffrés (HTTPS), mots de passe chiffrés, et règles d'accès : chacun ne peut modifier que ses propres informations.</Para>

      <Titre>9. Âge minimum</Titre>
      <Para>L'appli s'adresse aux personnes de 15 ans et plus ; en dessous, l'accord d'un parent est nécessaire.</Para>

      <Titre>10. Modifications</Titre>
      <Para>Cette politique peut évoluer ; la date de mise à jour sera modifiée et vous serez informé dans l'appli en cas de changement important.</Para>
    </Ecran>
  );
}
