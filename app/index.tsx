import { LinearGradient } from "expo-linear-gradient";
import { router, type Href } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";
import { LogoChrono, LogoDenivele, LogoDifficulte, LogoLongueur, LogoPente } from "../src/components/logos";
import { C, CoinCoupe, Ecran, F, MentionPremium, NOEL } from "../src/components/ui";
import { COTES } from "../src/data/cotes";
import { BandeauPartenaires } from "../src/components/partenaire";
import { LumieresArbres, NeigeRebord } from "../src/components/noel";

/** D+ maximal : la somme du dénivelé de toutes les côtes. */
const DPLUS_MAX = COTES.reduce((t, c) => t + c.denivele, 0);
import { useAuth } from "../src/lib/auth";
import { useJournee, useMesRecords } from "../src/lib/donnees";
import { useMaPlace } from "../src/lib/palmares";
import { rangDe } from "../src/lib/palmares-calcul";
import { VERSION } from "../src/version";

/** Bande hachurée lichen / noir sous la couverture. */
const Hachures = () => (
  <Svg width="100%" height={7} style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
    <Defs>
      <Pattern id="h" width={24} height={24} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <Rect width={12} height={24} fill={C.lichen} />
        <Rect x={12} width={12} height={24} fill={C.fond} />
      </Pattern>
    </Defs>
    <Rect width="100%" height={7} fill="url(#h)" />
  </Svg>
);

/** Reflet lumineux qui balaie la tuile Premium de gauche à droite, toutes les 3,5 s. */
function Brillance() {
  const [largeur, setLargeur] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!largeur) return;
    const boucle = Animated.loop(Animated.sequence([
      Animated.timing(x, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.delay(2200),
      Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    boucle.start();
    return () => boucle.stop();
  }, [largeur]);
  const bande = 90;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}>
      {largeur ? (
        <Animated.View style={{ position: "absolute", top: -20, bottom: -20, width: bande,
          transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-bande * 1.5, largeur + bande * 0.5] }) }, { skewX: "-20deg" }] }}>
          <LinearGradient colors={["rgba(255,236,170,0)", "rgba(255,236,170,0.38)", "rgba(255,236,170,0)"]}
            start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ) : null}
    </View>
  );
}

// Pendant Noël, la même photo en blanc « neige ».
const IMAGE_ACCUEIL = NOEL ? require("../assets/couverture-noel.jpg") : require("../assets/couverture.jpg");

/** Dégradé « or » des contenus Premium, assorti au sous-bois sombre. */
const DEGRADE_OR = [C.orHaut, C.orBas] as const;

function Tuile({ titre, sous, icone, vers, large, enfants, or, verrou }: {
  titre: string; sous: string; icone?: string; vers: Href; large?: boolean; enfants?: ReactNode; or?: boolean;
  /** Version light : réservé à Premium (la tuile reste ouvrable pour voir ce que Premium apporte). */
  verrou?: boolean;
}) {
  return (
    <Pressable onPress={() => router.push(vers)} accessibilityRole="button" accessibilityLabel={`${titre}. ${sous}`}
      style={({ pressed }) => [st.tuileZone, large && { width: "100%" }, or && st.halo, pressed && { opacity: 0.75 }]}>
      <LinearGradient colors={or ? DEGRADE_OR : [C.tuileHaut, C.tuileBas]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }}
        style={[st.tuile, or && { borderWidth: 1, borderColor: C.orBord }]}>
        <View style={[st.lisere, or && { backgroundColor: C.orLisere }]} />
        {icone ? <Text style={st.icone}>{icone}</Text> : null}
        <Text style={[st.tTitre, or && { color: C.orTitre }]}>{or ? `⭐ ${titre}` : titre}</Text>
        <Text style={[st.tSous, or && { color: C.orTexte }]}>{sous}</Text>
        {verrou ? <MentionPremium style={{ marginTop: 8 }} /> : null}
        {enfants}
        {or ? <Brillance /> : null}
        <CoinCoupe />
      </LinearGradient>
      {NOEL ? <NeigeRebord graine={titre.length} /> : null}
    </Pressable>
  );
}

function TuileEnregistrement() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.35, duration: 550, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [pulse]);
  return (
    <Pressable onPress={() => router.push("/enregistrement")} accessibilityRole="button"
      accessibilityLabel="Lancement du Trail. GPS, chrono automatique et annonces vocales"
      style={({ pressed }) => [st.tuileZone, { width: "100%" }, pressed && { opacity: 0.8 }]}>
      <LinearGradient colors={[C.feu, C.feu2]} start={{ x: 0, y: 0.4 }} end={{ x: 1, y: 0.6 }}
        style={[st.tuile, { minHeight: 0, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 }]}>
        <View style={[st.lisere, { backgroundColor: "#fff" }]} />
        {NOEL ? (
          // Noël : tête du Père Noël qui se balance et sautille au rythme du clignotement.
          <Animated.Text style={{ fontSize: 28, transform: [
            { rotate: pulse.interpolate({ inputRange: [0.35, 1], outputRange: ["-14deg", "10deg"] }) },
            { translateY: pulse.interpolate({ inputRange: [0.35, 1], outputRange: [-3, 1] }) },
            { scale: pulse.interpolate({ inputRange: [0.35, 1], outputRange: [1.12, 1] }) },
          ] }}>🎅</Animated.Text>
        ) : (
          <Animated.Text style={{ fontSize: 20, color: "#fff", opacity: pulse, transform: [{ scale: pulse.interpolate({ inputRange: [0.35, 1], outputRange: [1.25, 1] }) }] }}>●</Animated.Text>
        )}
        <Text style={[st.tTitre, { flex: 1, color: "#fff", fontSize: 30, lineHeight: 32 }]} numberOfLines={1} adjustsFontSizeToFit>Lancement du Trail</Text>
        <CoinCoupe />
      </LinearGradient>
      {NOEL ? <NeigeRebord graine={42} epaisseur={13} /> : null}
    </Pressable>
  );
}

export default function Accueil() {
  const { profil } = useAuth();
  const mes = useMesRecords();
  const faites = COTES.filter((c) => mes[c.id]);
  const premium = !!profil?.premium;
  // Records battus (or, argent, bronze) calculés sur mes meilleurs chronos : visibles aussi en version light.
  const recordsBattus = [0, 1, 2].map((r) => faites.filter((c) => rangDe(c, mes[c.id]) === r).length);
  const place = useMaPlace();
  const jour = useJournee();
  // Largeur réelle de l'écran : les images vont d'un bord à l'autre sans être recadrées.
  const { width: L } = useWindowDimensions();
  // Image d'accueil : la photo du coureur (720 × 703), en pleine largeur, sans recadrage.
  const IW = L, IH = (L * 703) / 720;

  const noel = NOEL; // habillage de Noël jusqu'au 1er janvier
  return (
    <Ecran retour={false}>
      <View style={noel ? { marginTop: 12 } : null}>
        <BandeauPartenaires enHaut />
        {noel ? <NeigeRebord graine={7} /> : null}
      </View>
      {(
        <View style={[st.records, { marginTop: noel ? 26 : 10 }]}>
          <Text style={st.recordsL} numberOfLines={2} adjustsFontSizeToFit>{"Records\nbattus"}</Text>
          {(["or", "argent", "bronze"] as const).map((k, i) => (
            // Liste des côtes de chaque médaille : réservée à Premium (en light, le compteur n'est pas cliquable).
            <Pressable key={k} disabled={!premium} onPress={() => router.push({ pathname: "/medailles", params: { rang: String(i) } })}
              accessibilityRole={premium ? "button" : "text"} accessibilityLabel={premium ? `Records ${k} battus : voir les côtes` : `Records ${k} battus`}
              style={({ pressed }) => [st.compteur, pressed && { opacity: 0.7 }]}>
              <Text style={st.compteurIcone}>{["🥇", "🥈", "🥉"][i]}</Text>
              <Text style={st.compteurV}>{premium ? place?.ligne?.[k] ?? 0 : recordsBattus[i]}</Text>
              {noel ? <NeigeRebord graine={i + 11} epaisseur={8} /> : null}
            </Pressable>
          ))}
        </View>
      )}
      <View style={[st.couvZone, { marginTop: 10 }]}>
        {/* Image d'accueil centrée, sans recadrage. */}
        <View style={{ width: L, flexDirection: "row", justifyContent: "center" }}>
          <View style={{ width: IW, height: IH }}>
            <Image source={IMAGE_ACCUEIL} style={{ width: IW, height: IH }} resizeMode="contain"
              accessibilityLabel="Côtes de trail de la Vallée de Chevreuse, tome 1 : Les Vaux de Cernay" />
            {noel ? <LumieresArbres largeur={IW} hauteur={IH} /> : null}
          </View>
        </View>
        <View style={{ height: 7, width: L }}><Hachures /></View>
      </View>


      {profil?.pseudo ? <Text style={st.salut}>Salut {profil.pseudo} !{noel ? " 🎄" : ""}</Text> : null}

      <Pressable onPress={() => router.push("/aujourdhui")} accessibilityRole="button"
        accessibilityLabel={`Aujourd'hui : ${jour.montees} côtes, ${jour.dPlus} mètres de dénivelé. Voir mes perfs du jour`}
        style={({ pressed }) => [st.jour, noel && { marginTop: 26 }, pressed && { opacity: 0.7 }]}>
        <Text style={st.jourL} numberOfLines={1} adjustsFontSizeToFit>Aujourd'hui</Text>
        <View style={st.jourCase}>
          <Text style={st.jourV}>{jour.montees}</Text>
          <Text style={[st.statL, { fontSize: 10 }]} numberOfLines={1}>{jour.montees > 1 ? "côtes" : "côte"}</Text>
          {noel ? <NeigeRebord graine={21} epaisseur={8} /> : null}
        </View>
        <View style={st.jourCase}>
          <Text style={st.jourV}>{jour.dPlus}<Text style={st.statU}> m</Text></Text>
          <Text style={[st.statL, { fontSize: 10 }]} numberOfLines={1}>D+</Text>
          {noel ? <NeigeRebord graine={22} epaisseur={8} /> : null}
        </View>
        <Text style={{ color: C.feu, fontSize: 22, marginLeft: -2 }}>›</Text>
      </Pressable>

      <View style={[st.stats, noel && { marginTop: 34 }]}>
        <View style={st.rangee}>
          {[
            { v: `${faites.length}`, u: `/${COTES.length}`, l: "Côtes réalisées" },
            ...(premium ? [
              { v: place ? `${place.ligne?.points ?? 0}` : "…", u: "", l: "Points" },
              { v: place ? `${place.ligne?.dPlusTotal ?? 0}` : "…", u: "m D+", sous: `/${DPLUS_MAX}m D+ max`, l: "Cumul D+" },
              { v: place?.rang ? `${place.rang}ᵉ` : place ? "—" : "…", u: place?.rang ? `/${place.total}` : "", l: "Classement" },
            ] : [
              // Version light : les cases restent visibles, avec la mention Premium.
              { v: "", u: "", l: "Points", verrou: true },
              { v: "", u: "", l: "Cumul D+", verrou: true },
              { v: "", u: "", l: "Classement", verrou: true },
            ]),
          ].map((x, i) => (
            <View key={x.l} style={[st.stat, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.ligne }]}>
              {"verrou" in x && x.verrou ? <MentionPremium style={{ alignSelf: "center", marginVertical: 8 }} />
                : <Text style={st.statV} numberOfLines={1} adjustsFontSizeToFit>{x.v}<Text style={st.statU}>{x.u}</Text></Text>}
              {"sous" in x && x.sous ? <Text style={st.statU} numberOfLines={1} adjustsFontSizeToFit>{x.sous}</Text> : null}
              <Text style={st.statL}>{x.l}</Text>
              {x.l === "Classement" && place?.rangSexe ? <Text style={[st.statL, { color: C.lichen }]}>{place.rangSexe}ᵉ {place.ligne?.sexe === "H" ? "homme" : "femme"}</Text> : null}
            </View>
          ))}
        </View>
        {noel ? <NeigeRebord graine={31} /> : null}
      </View>

      <View style={{ marginTop: noel ? 40 : 12 }}><TuileEnregistrement /></View>
      <View style={[st.grille, noel && { rowGap: 36, marginTop: 36 }]}>
        <Tuile titre="Mon profil" sous="Nom et pseudo" icone="🧗" vers="/profil" />
        <Tuile titre="Mes perfs" sous={`${faites.length}/${COTES.length} côtes chronométrées`} icone="⏱️" vers="/perfs" verrou={!premium} />
        <Tuile titre="Communauté" sous="Records des Vaux de Cernay" icone="🏃" vers="/communaute" verrou={!premium} />
        <Tuile titre="Mon groupe" sous="Mes amis" icone="👥" vers="/groupe" verrou={!premium} />
        <Tuile titre="Fiches des côtes" sous="Dénivelé, pente, chronos de référence" icone="📋" vers="/fiches"
          enfants={<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
            <LogoDenivele taille={22} /><LogoPente taille={22} /><LogoLongueur taille={22} /><LogoChrono taille={22} /><LogoDifficulte taille={22} />
          </View>} />
        <Tuile titre="Réglages" sous="Voix et annonces vocales" icone="⚙️" vers="/reglages" />
        <Tuile titre="Parcours Premium" sous="Les Maréchaux · Les Vindrins · la grande boucle de 3H00" icone="🗺️" vers="/parcours-premium" large or verrou={!premium} />
      </View>

      <Text style={{ color: C.gris, fontSize: 11, textAlign: "center", marginTop: 16 }}>Version du {VERSION}</Text>
    </Ecran>
  );
}

const st = StyleSheet.create({
  couvZone: { marginTop: -16, alignSelf: "center" },
  salut: { fontFamily: F.titre, fontSize: 16, lineHeight: 18, color: C.texte, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 8 },
  rangee: { flexDirection: "row" },
  halo: { shadowColor: C.orHalo, shadowOpacity: 0.55, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 10 },
  bord: { position: "absolute", top: 0, overflow: "hidden" },
  jour: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  jourL: { fontFamily: F.gras, fontSize: 10, lineHeight: 11, color: C.feu, textTransform: "uppercase", letterSpacing: 0.4, width: 82 },
  jourCase: { flex: 1, flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: 5, paddingVertical: 1, borderWidth: 1, borderColor: C.feu, borderTopRightRadius: 12, borderBottomLeftRadius: 12, backgroundColor: NOEL ? C.carte : "rgba(255,61,31,0.08)" },
  jourV: { fontFamily: F.titre, fontSize: 20, lineHeight: 23, color: C.texte, fontVariant: ["tabular-nums"] },
  statU: { fontFamily: F.gras, fontSize: 15, color: C.gris },
  records: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  recordsL: { fontFamily: F.gras, fontSize: 10, lineHeight: 11, color: C.gris, textTransform: "uppercase", letterSpacing: 0.4, width: 82 },
  compteur: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 1, backgroundColor: C.mousse, borderWidth: 1, borderColor: C.ligne, borderTopRightRadius: 12, borderBottomLeftRadius: 12 },
  compteurIcone: { fontSize: 16 },
  compteurV: { fontFamily: F.titre, fontSize: 22, lineHeight: 25, color: C.texte, fontVariant: ["tabular-nums"] },
  stats: { marginTop: 10, backgroundColor: C.mousse, borderTopWidth: 2, borderBottomWidth: 2, borderColor: C.lichen },
  stat: { flex: 1, alignItems: "center", paddingVertical: 5, paddingHorizontal: 6 },
  statV: { fontFamily: F.titre, fontSize: 28, lineHeight: 30, color: C.lichen, fontVariant: ["tabular-nums"] },
  statL: { fontFamily: F.gras, fontSize: 11, color: C.gris, textTransform: "uppercase", letterSpacing: 0.8, textAlign: "center" },
  grille: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginTop: 14 },
  tuileZone: { width: "48.5%" },
  tuile: { paddingVertical: 16, paddingLeft: 18, paddingRight: 14, minHeight: 112, overflow: "hidden" },
  lisere: { position: "absolute", left: 0, top: 0, bottom: 0, width: 6, backgroundColor: C.lichen },
  icone: { fontSize: 28, marginBottom: 6, color: C.texte },
  tTitre: { fontFamily: F.titre, fontSize: 24, lineHeight: 25, color: C.texte, textTransform: "uppercase", letterSpacing: 0.7 },
  tSous: { fontSize: 12.5, color: C.gris, marginTop: 3 },
  pied: { marginTop: 16, alignSelf: "center" },
});
