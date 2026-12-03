/* ==========================================================================
   SUPABASE CONFIGURATIE (Vul hier optioneel je vaste URL & Key in)
   ========================================================================== */
const DEFAULT_SB_URL = 'https://bdqrjhebyqevdyhncepw.supabase.co';
const DEFAULT_SB_KEY = 'sb_publishable_2KILhj79jrbSVbusAjnCSw_SMvxRvhA';

const $=s=>document.querySelector(s);

function isSafeHttpUrl(rawUrl){
 try{
  const trimmed=String(rawUrl||'').trim().replace(/[),.;!?]+$/,'');
  if(!/^https?:\/\//i.test(trimmed))return'';
  const parsed=new URL(trimmed);
  if(parsed.protocol!=='http:'&&parsed.protocol!=='https:')return'';
  return parsed.href;
 }catch(x){return''}
}

function linkifySafe(rawText){
 const str=String(rawText??'');
 const urlRegex=/https?:\/\/[^\s<>"']+/gi;
 let out='';
 let lastIdx=0;
 let match;
 while((match=urlRegex.exec(str))!==null){
  const start=match.index;
  const fullMatch=match[0];
  out+=esc(str.slice(lastIdx,start));
  const cleanMatch=fullMatch.replace(/[),.;!?]+$/,'');
  const trailing=fullMatch.slice(cleanMatch.length);
  const safeHref=isSafeHttpUrl(cleanMatch);
  if(safeHref){
   out+=`<a href="${esc(safeHref)}" target="_blank" rel="noopener noreferrer" class="underline decoration-current/70 underline-offset-2 font-semibold break-all hover:opacity-85">${esc(cleanMatch)}</a>${esc(trailing)}`;
  }else{
   out+=esc(fullMatch);
  }
  lastIdx=start+fullMatch.length;
 }
 out+=esc(str.slice(lastIdx));
 return out;
}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);

/* ---------- Meertaligheid (NL / EN / FR / IT) & Dag/Nacht Modus ---------- */
const LANGS = {
 nl: {
  code:'nl', locale:'nl-BE', flag:'🇧🇪', name:'Nederlands (BE)',
  sport_wielrennen:'Wielrennen', sport_ski:'Skiën/Snowboarden', sport_hiken:'Hiken', sport_trip:'Trip',
  nav_explore:'Explore', nav_upcoming:'Aankomend', nav_history:'Geschiedenis', nav_new:'Nieuw',
  sub_explore:'Publieke tochten in de buurt',
  sub_upcoming:'Tochten waar je organisator bent, gaat of misschien meegaat',
  sub_history:'Open een voorbije tocht en plan hem opnieuw.',
  empty_explore:'Nog geen publieke tochten.',
  empty_sport:'Geen publieke tochten voor deze sport.',
  empty_upcoming:'Nog niets gepland.',
  empty_history:'Nog geen voorbije tochten.',
  empty_filter:'Geen tochten gevonden voor je huidige zoekopdracht of filters.',
  search_ph:'Zoek op titel, regio, startplaats…',
  filter_gpx:'Met GPX', filter_carpool:'Vrije carpool', filter_reset:'Reset', clear_filters:'Filters wissen',
  lbl_sport:'Sport:', lbl_sort:'Sorteer:', opt_all:'Alles',
  sort_date:'Datum', sort_dist:'Afstand tot start', sort_length:'Lengte rit',
  going_count:'gaan mee', vis_private:'🔒 Privé', vis_public:'🌍 Publiek',
  tag_org:'👑 Organisator', tag_yes:'✅ Gaat', tag_maybe:'🤔 Misschien', tag_no:'❌ Kan niet',
  login:'Inloggen', profile:'Profiel', back:'Terug', org_by:'Georganiseerd door', navigate:'Navigeer',
  wx_feels:'Gevoel', wx_temp:'Temperatuur', wx_gusts:'Stoten', wx_wind:'Wind', wx_rain:'Neerslag',
  wx_unavail:'Weerbericht nog niet beschikbaar (datum ligt te ver vooruit of locatie ontbreekt)',
  sec_info:'Route-info', sec_route:'Route', sec_who:'Wie gaat er mee?', sec_carpool:'Carpool', sec_gear:'Wie neemt wat mee?', sec_chat:'Chat',
  stat_dist:'Afstand', stat_gain:'Hoogtemeters', stat_max:'Hoogste punt',
  elev_title:'Hoogteprofiel', elev_hint:'Beweeg over grafiek voor km, hoogte & %',
  climbs_title:'Gecategoriseerde beklimmingen', climbs_tap:'Tik om in te zoomen', climb_word:'Klim',
  c_len:'Lengte', c_avg:'Gemiddeld', c_max:'Max.',
  share_nav:'Deel naar Wahoo/Garmin', dl_gpx:'Download GPX',
  logged_in_as:'Ingelogd als', name_ph:'Jouw naam (geen account nodig)',
  btn_yes:'Ik ga mee', btn_maybe:'Misschien', btn_no:'Kan niet',
  grp_yes:'Gaan mee', grp_maybe:'Misschien', grp_no:'Kunnen niet',
  spots:'plekken', rack:'fietsendrager', free:'vrij', full:'vol',
  leave_car:'Stap uit', join_car:'+ Stap in', del_car:'Verwijder mijn auto', no_cars:'Nog geen auto’s. Rijd jij?',
  i_drive:'Ik rijd zelf met de auto', seats_lbl:'Plekken', add_car:'+ Auto',
  i_bring:'Ik neem mee', claimed:'geclaimd', new_gear_ph:'Nieuw item toevoegen…',
  no_msgs:'Nog geen berichten.', chat_ph:'Stuur een bericht…',
  wa_share:'Kopieer WhatsApp-uitnodiging',
  org_only:'Alleen jij als organisator', edit:'Aanpassen', del:'Verwijderen', replan:'Opnieuw plannen',
  new_title:'Nieuwe tocht', edit_title:'Tocht aanpassen',
  f_owner:'Jouw naam (organisator)', f_type:'Soort activiteit', f_title:'Titel', f_date:'Datum', f_time:'Tijd',
  f_loc:'Startlocatie', f_vis:'Zichtbaarheid', f_vis_pub_sub:'Zichtbaar in Explore', f_vis_priv_sub:'Alleen via link',
  f_desc:'Beschrijving / route-info', f_gpx:'GPX-bestand (optioneel)', f_gpx_up:'Upload .gpx', f_gpx_other:'Ander .gpx-bestand kiezen',
  f_parts:'Onderdelen (zet uit wat je niet nodig hebt)',
  f_banner:'Header-banner', banner_sport:'Sportkleur', banner_photo:'Eigen foto', banner_none:'Geen banner', banner_upload:'Kies bannerfoto', banner_change:'Andere bannerfoto kiezen', banner_remove:'Foto wissen', f_gear_list:'Wie neemt wat mee? (één item per regel)',
  tpl_btn:'Sjabloon', btn_save:'Opslaan', btn_create:'Maak tocht aan', del_event_btn:'Tocht verwijderen',
  notifs_title:'Meldingen', notifs_new:'nieuw', notifs_read_all:'Alles gelezen', notifs_clear:'Meldingen wissen',
  notifs_empty:'Nog geen meldingen.', notifs_empty_sub:'Zet jezelf op Gaat of Misschien bij een tocht om updates en chatberichten te ontvangen.',
  my_profile:'Mijn Profiel', lang_lbl:'Taal / Language', following_lbl:'Gevolgd', followers_lbl:'Volgers', following_count_lbl:'Volgend', follow_btn:'Volgen', following_btn:'Volgend', unfollow_btn:'Ontvolgen', followed_toast:'Je volgt nu', unfollowed_toast:'Ontvolgd', new_plan_notif:'heeft een nieuwe tocht gepland:', started_following_notif:'volgt jou nu', following_empty:'Je volgt nog niemand. Tik op een deelnemer of organisator om iemand te volgen.', followers_empty:'Nog geen volgers.', profile_events:'Geplande tochten', profile_past_events:'Afgelopen tochten', profile_no_events:'Nog geen publieke tochten gepland.', profile_stats_events:'Tochten', profile_stats_km:'GPX km', profile_stats_gain:'Hoogtemeters', open_full_profile:'Volledig profiel', for_you_tab:'For You', for_you_sub:'Geplande tochten van mensen die je volgt', for_you_empty:'Nog geen geplande tochten van mensen die je volgt.',
  f_max_spots:'Max. deelnemers (optioneel)', f_max_ph:'Onbeperkt', spots_left:'plekken vrij', event_full:'Volzet (wachtlijst)', waitlist_lbl:'Wachtlijst', btn_waitlist:'Op wachtlijst', joined_waitlist:'Op wachtlijst gezet ⏳', promoted_toast:'Plek vrijgekomen! Je staat nu bij Gaan mee 🎉',
  offline_msg:'Offline modus — opgeslagen routes, kaartgegevens & lijsten blijven beschikbaar.'
 },
 en: {
  code:'en', locale:'en-GB', flag:'🇬🇧', name:'English',
  sport_wielrennen:'Cycling', sport_ski:'Skiing/Snowboard', sport_hiken:'Hiking', sport_trip:'Trip',
  nav_explore:'Explore', nav_upcoming:'Upcoming', nav_history:'History', nav_new:'New',
  sub_explore:'Public rides & trips nearby',
  sub_upcoming:'Events you organize, attend or might join',
  sub_history:'Open a past event to replan it.',
  empty_explore:'No public events yet.',
  empty_sport:'No public events for this sport.',
  empty_upcoming:'Nothing planned yet.',
  empty_history:'No past events yet.',
  empty_filter:'No events match your search or filters.',
  search_ph:'Search title, region, start location…',
  filter_gpx:'With GPX', filter_carpool:'Free carpool', filter_reset:'Reset', clear_filters:'Clear filters',
  lbl_sport:'Sport:', lbl_sort:'Sort:', opt_all:'All',
  sort_date:'Date', sort_dist:'Distance to start', sort_length:'Route length',
  going_count:'going', vis_private:'🔒 Private', vis_public:'🌍 Public',
  tag_org:'👑 Organizer', tag_yes:'✅ Going', tag_maybe:'🤔 Maybe', tag_no:'❌ Can’t go',
  login:'Log in', profile:'Profile', back:'Back', org_by:'Organized by', navigate:'Navigate',
  wx_feels:'Feels', wx_temp:'Temperature', wx_gusts:'Gusts', wx_wind:'Wind', wx_rain:'Rain',
  wx_unavail:'Forecast unavailable (date is too far ahead or location missing)',
  sec_info:'Route info', sec_route:'Route', sec_who:'Who’s joining?', sec_carpool:'Carpool', sec_gear:'Who brings what?', sec_chat:'Chat',
  stat_dist:'Distance', stat_gain:'Elevation gain', stat_max:'Highest point',
  elev_title:'Elevation profile', elev_hint:'Hover/drag chart for km, elevation & %',
  climbs_title:'Categorized climbs', climbs_tap:'Tap to zoom', climb_word:'Climb',
  c_len:'Length', c_avg:'Average', c_max:'Max.',
  share_nav:'Send to Wahoo/Garmin', dl_gpx:'Download GPX',
  logged_in_as:'Logged in as', name_ph:'Your name (no account needed)',
  btn_yes:'I’m going', btn_maybe:'Maybe', btn_no:'Can’t go',
  grp_yes:'Going', grp_maybe:'Maybe', grp_no:'Can’t go',
  spots:'seats', rack:'bike rack', free:'free', full:'full',
  leave_car:'Leave', join_car:'+ Join', del_car:'Remove my car', no_cars:'No cars yet. Are you driving?',
  i_drive:'I’m driving my car', seats_lbl:'Seats', add_car:'+ Car',
  i_bring:'I’ll bring', claimed:'claimed', new_gear_ph:'Add new item…',
  no_msgs:'No messages yet.', chat_ph:'Send a message…',
  wa_share:'Copy WhatsApp invite',
  org_only:'Organizer controls', edit:'Edit', del:'Delete', replan:'Plan again',
  new_title:'New event', edit_title:'Edit event',
  f_owner:'Your name (organizer)', f_type:'Activity type', f_title:'Title', f_date:'Date', f_time:'Time',
  f_loc:'Start location', f_vis:'Visibility', f_vis_pub_sub:'Visible in Explore', f_vis_priv_sub:'Only via link',
  f_desc:'Description / route notes', f_gpx:'GPX file (optional)', f_gpx_up:'Upload .gpx', f_gpx_other:'Choose another .gpx',
  f_parts:'Modules (toggle off what you don’t need)',
  f_banner:'Header banner', banner_sport:'Sport color', banner_photo:'Custom photo', banner_none:'No banner', banner_upload:'Choose banner photo', banner_change:'Choose another photo', banner_remove:'Remove photo', f_gear_list:'Packing list (one item per line)',
  tpl_btn:'Template', btn_save:'Save', btn_create:'Create event', del_event_btn:'Delete event',
  notifs_title:'Notifications', notifs_new:'new', notifs_read_all:'Mark all read', notifs_clear:'Clear notifications',
  notifs_empty:'No notifications yet.', notifs_empty_sub:'RSVP Going or Maybe on an event to get live chat and update alerts.',
  my_profile:'My Profile', lang_lbl:'Language', following_lbl:'Following', followers_lbl:'Followers', following_count_lbl:'Following', follow_btn:'Follow', following_btn:'Following', unfollow_btn:'Unfollow', followed_toast:'Now following', unfollowed_toast:'Unfollowed', new_plan_notif:'planned a new event:', started_following_notif:'started following you', following_empty:'You aren’t following anyone yet. Tap a participant or organizer to follow them.', followers_empty:'No followers yet.', profile_events:'Planned events', profile_past_events:'Past events', profile_no_events:'No public events planned yet.', profile_stats_events:'Events', profile_stats_km:'GPX km', profile_stats_gain:'Elevation +', open_full_profile:'Full profile', for_you_tab:'For You', for_you_sub:'Upcoming hikes from people you follow', for_you_empty:'No upcoming hikes from people you follow yet.',
  f_max_spots:'Max participants (optional)', f_max_ph:'Unlimited', spots_left:'spots left', event_full:'Full (waitlist)', waitlist_lbl:'Waitlist', btn_waitlist:'Join waitlist', joined_waitlist:'Added to waitlist ⏳', promoted_toast:'Spot opened up! You are now Going 🎉',
  offline_msg:'Offline mode — cached routes, maps & lists remain available.'
 },
 fr: {
  code:'fr', locale:'fr-FR', flag:'🇫🇷', name:'Français',
  sport_wielrennen:'Cyclisme', sport_ski:'Ski/Snowboard', sport_hiken:'Randonnée', sport_trip:'Trip',
  nav_explore:'Explorer', nav_upcoming:'À venir', nav_history:'Historique', nav_new:'Nouveau',
  sub_explore:'Sorties publiques à proximité',
  sub_upcoming:'Sorties que vous organisez ou rejoignez',
  sub_history:'Ouvrez une sortie passée pour la replanifier.',
  empty_explore:'Aucune sortie publique.',
  empty_sport:'Aucune sortie publique pour ce sport.',
  empty_upcoming:'Rien de prévu pour le moment.',
  empty_history:'Aucune sortie passée.',
  empty_filter:'Aucune sortie ne correspond à votre recherche.',
  search_ph:'Rechercher titre, région, départ…',
  filter_gpx:'Avec GPX', filter_carpool:'Covoiturage libre', filter_reset:'Reset', clear_filters:'Effacer filtres',
  lbl_sport:'Sport :', lbl_sort:'Trier :', opt_all:'Tout',
  sort_date:'Date', sort_dist:'Distance du départ', sort_length:'Distance parcours',
  going_count:'participants', vis_private:'🔒 Privé', vis_public:'🌍 Public',
  tag_org:'👑 Organisateur', tag_yes:'✅ Participe', tag_maybe:'🤔 Peut-être', tag_no:'❌ Absent',
  login:'Connexion', profile:'Profil', back:'Retour', org_by:'Organisé par', navigate:'Itinéraire',
  wx_feels:'Ressenti', wx_temp:'Température', wx_gusts:'Rafales', wx_wind:'Vent', wx_rain:'Pluie',
  wx_unavail:'Météo indisponible (date trop lointaine ou lieu manquant)',
  sec_info:'Infos parcours', sec_route:'Parcours', sec_who:'Qui participe ?', sec_carpool:'Covoiturage', sec_gear:'Qui apporte quoi ?', sec_chat:'Discussion',
  stat_dist:'Distance', stat_gain:'Dénivelé +', stat_max:'Point culminant',
  elev_title:'Profil altimétrique', elev_hint:'Glissez sur le graphique pour km, altitude & %',
  climbs_title:'Cols & ascensions', climbs_tap:'Touchez pour zoomer', climb_word:'Ascension',
  c_len:'Longueur', c_avg:'Moyenne', c_max:'Max.',
  share_nav:'Envoyer vers Wahoo/Garmin', dl_gpx:'Télécharger GPX',
  logged_in_as:'Connecté en tant que', name_ph:'Votre nom (sans compte requis)',
  btn_yes:'Je viens', btn_maybe:'Peut-être', btn_no:'Absent',
  grp_yes:'Participants', grp_maybe:'Peut-être', grp_no:'Absents',
  spots:'places', rack:'porte-vélos', free:'libre(s)', full:'complet',
  leave_car:'Quitter', join_car:'+ Monter', del_car:'Supprimer ma voiture', no_cars:'Aucune voiture. Vous conduisez ?',
  i_drive:'Je prends ma voiture', seats_lbl:'Places', add_car:'+ Voiture',
  i_bring:'J’apporte', claimed:'pris', new_gear_ph:'Ajouter un élément…',
  no_msgs:'Aucun message.', chat_ph:'Envoyer un message…',
  wa_share:'Copier l’invitation WhatsApp',
  org_only:'Options organisateur', edit:'Modifier', del:'Supprimer', replan:'Replanifier',
  new_title:'Nouvelle sortie', edit_title:'Modifier la sortie',
  f_owner:'Votre nom (organisateur)', f_type:'Type d’activité', f_title:'Titre', f_date:'Date', f_time:'Heure',
  f_loc:'Lieu de départ', f_vis:'Visibilité', f_vis_pub_sub:'Visible dans Explorer', f_vis_priv_sub:'Uniquement via lien',
  f_desc:'Description / infos parcours', f_gpx:'Fichier GPX (optionnel)', f_gpx_up:'Importer .gpx', f_gpx_other:'Choisir un autre .gpx',
  f_parts:'Modules (désactivez l’inutile)',
  f_banner:'Bannière d’en-tête', banner_sport:'Couleur sport', banner_photo:'Photo perso', banner_none:'Sans bannière', banner_upload:'Choisir une photo', banner_change:'Changer de photo', banner_remove:'Supprimer la photo', f_gear_list:'Matériel (un élément par ligne)',
  tpl_btn:'Modèle', btn_save:'Enregistrer', btn_create:'Créer la sortie', del_event_btn:'Supprimer la sortie',
  notifs_title:'Notifications', notifs_new:'nouveau(x)', notifs_read_all:'Tout lu', notifs_clear:'Effacer',
  notifs_empty:'Aucune notification.', notifs_empty_sub:'Indiquez Je viens ou Peut-être pour recevoir les messages et mises à jour.',
  my_profile:'Mon Profil', lang_lbl:'Langue', following_lbl:'Abonnements', followers_lbl:'Abonnés', following_count_lbl:'Abonnements', follow_btn:'Suivre', following_btn:'Suivi', unfollow_btn:'Ne plus suivre', followed_toast:'Vous suivez maintenant', unfollowed_toast:'Abonnement retiré', new_plan_notif:'a planifié une nouvelle sortie :', started_following_notif:'vous suit maintenant', following_empty:'Vous ne suivez personne. Touchez un participant ou organisateur pour le suivre.', followers_empty:'Aucun abonné pour l’instant.', profile_events:'Sorties prévues', profile_past_events:'Sorties passées', profile_no_events:'Aucune sortie publique prévue.', profile_stats_events:'Sorties', profile_stats_km:'Km GPX', profile_stats_gain:'Dénivelé +', open_full_profile:'Profil complet', for_you_tab:'For You', for_you_sub:'Randonnées prévues par les personnes suivies', for_you_empty:'Aucune randonnée prévue par vos abonnements.',
  f_max_spots:'Max. participants (optionnel)', f_max_ph:'Illimité', spots_left:'places libres', event_full:'Complet (liste d’attente)', waitlist_lbl:'Liste d’attente', btn_waitlist:'Liste d’attente', joined_waitlist:'Inscrit sur liste d’attente ⏳', promoted_toast:'Une place s’est libérée ! Vous participez 🎉',
  offline_msg:'Mode hors-ligne — parcours, cartes et listes enregistrés restent accessibles.'
 },
 it: {
  code:'it', locale:'it-IT', flag:'🇮🇹', name:'Italiano',
  sport_wielrennen:'Ciclismo', sport_ski:'Sci/Snowboard', sport_hiken:'Trekking', sport_trip:'Viaggio',
  nav_explore:'Esplora', nav_upcoming:'In programma', nav_history:'Storico', nav_new:'Nuovo',
  sub_explore:'Uscite pubbliche nelle vicinanze',
  sub_upcoming:'Uscite che organizzi o a cui partecipi',
  sub_history:'Apri un’uscita passata per riprogrammarla.',
  empty_explore:'Nessuna uscita pubblica.',
  empty_sport:'Nessuna uscita pubblica per questo sport.',
  empty_upcoming:'Nulla in programma.',
  empty_history:'Nessuna uscita passata.',
  empty_filter:'Nessuna uscita trovata per i filtri selezionati.',
  search_ph:'Cerca titolo, zona, partenza…',
  filter_gpx:'Con GPX', filter_carpool:'Posti auto', filter_reset:'Reset', clear_filters:'Azzera filtri',
  lbl_sport:'Sport:', lbl_sort:'Ordina:', opt_all:'Tutti',
  sort_date:'Data', sort_dist:'Distanza partenza', sort_length:'Lunghezza giro',
  going_count:'partecipano', vis_private:'🔒 Privato', vis_public:'🌍 Pubblico',
  tag_org:'👑 Organizzatore', tag_yes:'✅ Partecipa', tag_maybe:'🤔 Forse', tag_no:'❌ Assente',
  login:'Accedi', profile:'Profilo', back:'Indietro', org_by:'Organizzato da', navigate:'Naviga',
  wx_feels:'Percepita', wx_temp:'Temperatura', wx_gusts:'Raffiche', wx_wind:'Vento', wx_rain:'Pioggia',
  wx_unavail:'Meteo non disponibile (data troppo lontana o luogo mancante)',
  sec_info:'Info percorso', sec_route:'Percorso', sec_who:'Chi partecipa?', sec_carpool:'Car pooling', sec_gear:'Chi porta cosa?', sec_chat:'Chat',
  stat_dist:'Distanza', stat_gain:'Dislivello +', stat_max:'Quota max',
  elev_title:'Profilo altimetrico', elev_hint:'Scorri sul grafico per km, quota & %',
  climbs_title:'Salite categorizzate', climbs_tap:'Tocca per ingrandire', climb_word:'Salita',
  c_len:'Lunghezza', c_avg:'Media', c_max:'Max.',
  share_nav:'Invia a Wahoo/Garmin', dl_gpx:'Scarica GPX',
  logged_in_as:'Accesso effettuato come', name_ph:'Il tuo nome (nessun account richiesto)',
  btn_yes:'Partecipo', btn_maybe:'Forse', btn_no:'Non posso',
  grp_yes:'Partecipanti', grp_maybe:'Forse', grp_no:'Assenti',
  spots:'posti', rack:'portabici', free:'liberi', full:'pieno',
  leave_car:'Scendi', join_car:'+ Sali', del_car:'Rimuovi la mia auto', no_cars:'Nessuna auto. Guidi tu?',
  i_drive:'Guido io con la mia auto', seats_lbl:'Posti', add_car:'+ Auto',
  i_bring:'Porto io', claimed:'assegnati', new_gear_ph:'Aggiungi oggetto…',
  no_msgs:'Nessun messaggio.', chat_ph:'Scrivi un messaggio…',
  wa_share:'Copia invito WhatsApp',
  org_only:'Controlli organizzatore', edit:'Modifica', del:'Elimina', replan:'Riprogramma',
  new_title:'Nuova uscita', edit_title:'Modifica uscita',
  f_owner:'Il tuo nome (organizzatore)', f_type:'Tipo di attività', f_title:'Titolo', f_date:'Data', f_time:'Ora',
  f_loc:'Luogo di partenza', f_vis:'Visibilità', f_vis_pub_sub:'Visibile in Esplora', f_vis_priv_sub:'Solo tramite link',
  f_desc:'Descrizione / info percorso', f_gpx:'File GPX (opzionale)', f_gpx_up:'Carica .gpx', f_gpx_other:'Scegli un altro .gpx',
  f_parts:'Sezioni (disattiva ciò che non serve)',
  f_banner:'Banner intestazione', banner_sport:'Colore sport', banner_photo:'Foto personale', banner_none:'Nessun banner', banner_upload:'Scegli foto banner', banner_change:'Cambia foto banner', banner_remove:'Rimuovi foto', f_gear_list:'Attrezzatura (un elemento per riga)',
  tpl_btn:'Modello', btn_save:'Salva', btn_create:'Crea uscita', del_event_btn:'Elimina uscita',
  notifs_title:'Notifiche', notifs_new:'nuove', notifs_read_all:'Segna tutte lette', notifs_clear:'Cancella notifiche',
  notifs_empty:'Nessuna notifica.', notifs_empty_sub:'Seleziona Partecipo o Forse per ricevere avvisi su chat e modifiche.',
  my_profile:'Il mio Profilo', lang_lbl:'Lingua', following_lbl:'Seguiti', followers_lbl:'Follower', following_count_lbl:'Seguiti', follow_btn:'Segui', following_btn:'Seguito', unfollow_btn:'Smetti di seguire', followed_toast:'Ora segui', unfollowed_toast:'Non segui più', new_plan_notif:'ha programmato una nuova uscita:', started_following_notif:'ha iniziato a seguirti', following_empty:'Non segui ancora nessuno. Tocca un partecipante o organizzatore per seguirlo.', followers_empty:'Nessun follower al momento.', profile_events:'Uscite in programma', profile_past_events:'Uscite passate', profile_no_events:'Nessuna uscita pubblica in programma.', profile_stats_events:'Uscite', profile_stats_km:'Km GPX', profile_stats_gain:'Dislivello +', open_full_profile:'Profilo completo', for_you_tab:'For You', for_you_sub:'Escursioni in programma di chi segui', for_you_empty:'Nessuna escursione in programma da chi segui.',
  f_max_spots:'Max partecipanti (opzionale)', f_max_ph:'Illimitato', spots_left:'posti liberi', event_full:'Completo (lista d’attesa)', waitlist_lbl:'Lista d’attesa', btn_waitlist:'Lista d’attesa', joined_waitlist:'Aggiunto alla lista d’attesa ⏳', promoted_toast:'Si è liberato un posto! Ora partecipi 🎉',
  offline_msg:'Modalità offline — percorsi, mappe e liste salvate restano disponibili.'
 }
};

let curLang = localStorage.getItem('sp_lang') || 'nl';
if(!LANGS[curLang]) curLang = 'nl';
const L = k => (LANGS[curLang] && LANGS[curLang][k]) || LANGS.nl[k] || k;
const curLocale = () => (LANGS[curLang] && LANGS[curLang].locale) || 'nl-BE';

function setLang(code){
 if(!LANGS[code])return;
 curLang=code;
 localStorage.setItem('sp_lang',code);
 document.documentElement.lang=code;
 if(draft&&!draft.editId&&!draft.gearCustom){
  draft.gear=getGearTemplate(draft.type);
 }
}

const GEAR_TEMPLATES_I18N = {
 nl: {
  wielrennen: 'Helm\nReservebanden & pomp\nEHBO-setje\nBidons & sportvoeding\nWindstopper / regenjasje',
  ski: 'Lawinepieper, sonde & schep\nStijgvellen / ski’s & stokken\nHelm & skibril (+ reserve-lens)\nEHBO-set & reddingsdeken\nThermos & snacks\nSkipas / ID',
  hiken: 'Hoofdlamp\nWaterfilter / 2L water\nRegenjas & warme laag\nEHBO-set & reddingsdeken\nPowerbank & laadkabel\nZonnebrand & pet',
  trip: 'Slaapzak & matje\nHoofdlamp\nToiletgerief & handdoek\nPowerbank & opladers\nEHBO-setje\nSnacks & drinken voor onderweg'
 },
 en: {
  wielrennen: 'Helmet\nSpare tubes & pump\nFirst-aid kit\nBottles & nutrition\nWindproof / rain jacket',
  ski: 'Avalanche transceiver, probe & shovel\nSkins / skis & poles\nHelmet & goggles (+ spare lens)\nFirst-aid kit & rescue blanket\nThermos & snacks\nSki pass / ID',
  hiken: 'Headlamp\nWater filter / 2L water\nRain jacket & warm layer\nFirst-aid kit & rescue blanket\nPower bank & cable\nSunscreen & cap',
  trip: 'Sleeping bag & pad\nHeadlamp\nToiletries & towel\nPower bank & chargers\nFirst-aid kit\nSnacks & drinks for the road'
 },
 fr: {
  wielrennen: 'Casque\nChambres à air & pompe\nTrousse de secours\nBidons & ravitaillement\nCoupe-vent / veste pluie',
  ski: 'DVA, sonde & pelle\nPeaux / skis & bâtons\nCasque & masque (+ écran rechange)\nTrousse secours & couverture survie\nThermos & encas\nForfait / pièce d’identité',
  hiken: 'Lampe frontale\nFiltre à eau / 2L d’eau\nVeste pluie & couche chaude\nTrousse secours & couverture survie\nBatterie externe & câble\nCrème solaire & casquette',
  trip: 'Sac de couchage & matelas\nLampe frontale\nTrousse de toilette & serviette\nBatterie externe & chargeurs\nTrousse de secours\nEncas & boissons'
 },
 it: {
  wielrennen: 'Casco\nCamere d’aria & pompa\nKit primo soccorso\nBorracce & gel/barrette\nAntivento / mantellina',
  ski: 'ARTVA, sonda & pala\nPelli / sci & bastoncini\nCasco & maschera (+ lente ricambio)\nKit soccorso & telo termico\nThermos & snack\nSkipass / documento',
  hiken: 'Lampada frontale\nFiltro acqua / 2L acqua\nGiacca antipioggia & strato termico\nKit soccorso & telo termico\nPower bank & cavo\nCrema solare & cappellino',
  trip: 'Sacco a pelo & materassino\nLampada frontale\nBeauty case & asciugamano\nPower bank & caricatori\nKit primo soccorso\nSnack e bevande'
 }
};
const getGearTemplate = type => (GEAR_TEMPLATES_I18N[curLang] && GEAR_TEMPLATES_I18N[curLang][type]) || GEAR_TEMPLATES_I18N.nl[type] || GEAR_TEMPLATES_I18N.nl.wielrennen;

const T={
 wielrennen:{icon:'bike',emoji:'🚴',bg:'from-orange-500 to-amber-400'},
 ski:{icon:'mountain-snow',emoji:'🎿',bg:'from-sky-600 to-cyan-400'},
 hiken:{icon:'footprints',emoji:'🥾',bg:'from-emerald-600 to-lime-500'},
 trip:{icon:'tent',emoji:'🏕️',bg:'from-violet-600 to-fuchsia-500'}
};
const sportLabel = k => L('sport_'+(T[k]?k:'wielrennen'));