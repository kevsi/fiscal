"use client"

import { addLocale, locale } from "primereact/api"

addLocale("fr", {
  firstDayOfWeek: 1,
  dayNames: [
    "Dimanche",
    "Lundi",
    "Mardi",
    "Mercredi",
    "Jeudi",
    "Vendredi",
    "Samedi",
  ],
  dayNamesShort: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
  dayNamesMin: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
  monthNames: [
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
  ],
  monthNamesShort: [
    "Jan",
    "Fév",
    "Mar",
    "Avr",
    "Mai",
    "Juin",
    "Juil",
    "Août",
    "Sep",
    "Oct",
    "Nov",
    "Déc",
  ],
  today: "Aujourd'hui",
  clear: "Effacer",
  accept: "Accepter",
  reject: "Rejeter",
  choose: "Choisir",
  upload: "Télécharger",
  cancel: "Annuler",
  passwordPrompt: "Entrer un mot de passe",
  weak: "Faible",
  medium: "Moyen",
  strong: "Fort",
  emptyFilterMessage: "Aucun résultat trouvé",
  emptyMessage: "Aucune option disponible",
})

export default function PrimereactClientConfig() {
  // Default language: fr
  locale("fr")
  
  return <></>
}
