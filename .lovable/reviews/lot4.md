# Lot 4 : contact, Brevo et inventaire de suivi

## 1. Proposition pour le formulaire de contact

Je propose les e-mails intégrés à Lovable, sans stockage de messages ajouté : le formulaire validerait le nom, l’e-mail et le message, puis enverrait un e-mail à contact@fredericbarbey.com. Le nom, l’e-mail et le message du visiteur figureraient dans cet e-mail ; son adresse serait l’adresse de réponse. La prise en charge de cette adresse de réponse a été vérifiée dans le service d’envoi.

Prérequis : un abonnement Lovable payant et un domaine d’expédition appartenant à Frédéric, vérifié pour l’envoi. Aucun domaine d’expédition n’est configuré dans ce projet. Pas de clé privée à fournir pour cette solution ; la clé gérée par Lovable est déjà présente. Pas besoin d’activer Lovable Cloud pour un envoi sans stockage dans ce projet. La vérification d’un domaine d’expédition n’implique pas de publier le site ni de déplacer le site web.

Tarif documenté : 50 000 e-mails par mois inclus dans les abonnements payants ; au-delà, 4 crédits pour 1 000 e-mails. Limites horaires selon l’abonnement. Le pied de désinscription imposé par Lovable ne peut pas être supprimé, même pour cet e-mail interne.

Aucun service activé, aucune clé ajoutée, aucun branchement du formulaire et aucun e-mail d’essai envoyé. Le formulaire reste bloqué. J’attends l’accord du COO avant tout branchement ; un essai d’envoi demanderait un accord distinct. Un exemplaire enregistré pourrait éviter la perte d’un message si l’envoi échoue, mais je n’en ajoute pas puisque tu as choisi une destination e-mail.

## 2. Brevo

L’emplacement est conservé dans le code de l’accueil, vide, avec exactement cette note : « emplacement du formulaire d'inscription Brevo, décision de Frédéric en attente ». La fenêtre et son ancien code restent disponibles mais ne sont pas affichés ni chargés ; aucune note, aucun espace réservé visible ni cadre Brevo n’est ajouté à la page.

## 3. Codes présents dans les copies originales

Audit des 62 réponses HTML conservées des lots 1 à 3, sans aucune nouvelle lecture du site d’origine. Deux identifiants configurés :

- Google tag : GT-NNV7NCF, chargé par https://www.googletagmanager.com/gtag/js?id=GT-NNV7NCF. Ce préfixe GT- désigne une balise Google, pas un conteneur Google Tag Manager GTM-. Initialisation : linker sur fredericbarbey.com, developer_id.dZTNiMT=true, puis config GT-NNV7NCF. Aucun identifiant G-..., GTM-... ou AW-... dans les HTML conservés. Les éventuelles destinations internes de cette balise Google ne sont pas visibles dans ces fichiers.
- Pixel Meta : 354885067614075, renseigné dans pixelIds de PixelYourSite Free 11.2.0.4. Pas de fbq init écrit directement dans les HTML : le module PixelYourSite l’effectue à partir de cet identifiant. Événements configurés : PageView, Form, Download, Comment, PageScroll (30 %) et TimeOnPage (30 secondes). La configuration indique advancedMatchingEnabled=true, serverApiEnabled=true et send_external_id=1 ; cela ne prouve pas qu’un envoi serveur aboutit ni quelles données sont effectivement reçues.
- Microsoft Clarity : aucun code ni identifiant trouvé.
- Hotjar : aucun code ni identifiant trouvé.
- TikTok : aucun code ni identifiant configuré trouvé ; le mot figure seulement dans une option d’intégration Cookiebot désactivée.
- Matomo/Piwik : aucun code ni identifiant trouvé.
- google-site-verification : aucune balise trouvée.
- facebook-domain-verification : aucune balise trouvée.

### Consentement d’origine

Aucun bandeau ou outil de consentement actif identifié dans les HTML conservés. PixelYourSite mentionne Cookiebot, Consent Magic, Real Cookie Banner, Cookie Notice et Cookie Law Info, mais leurs intégrations sont désactivées. Les options « consentement préalable » Facebook et Analytics sont à true, tandis que les quatre signaux Google sont configurés sur granted : ces options seules ne démontrent pas un consentement recueilli.

Je n’ai pas refait de visite de l’original ; un bandeau injecté par un service externe non visible dans les copies ne peut donc pas être exclu.

### Pages où les deux identifiants apparaissent

Les deux identifiants sont présents sur chacune des 57 pages du projet ci-dessous :

- /
- /coaching/
- /histoire/
- /stages/
- /actu/
- /livres/
- /outils-pratiques/
- /app-oracle/
- /app-enneagramme-2/
- /vie-anterieure/
- /mails-prives/
- /youtube/
- /contact/
- /certifications/
- /presse-et-rencontres/
- /mentions-legales/
- /conditions-generales-de-vente/
- /politique-de-confidentialite/
- /mon-1er-livre-est-sorti/
- /atelier-experience-thonon-les-bains-27-juin/
- /ceremonie-de-remise-des-diplomes-hypnose-ericksonienne/
- /certification-ngh-national-guild-of-hypnotists/
- /collaboration-exceptionnelle-avec-mental-waves/
- /conference-experience-thonon-les-bains-26-juin/
- /dedicace-cultura-bayonne-30-mai/
- /dedicace-devenez-medium-varennes/
- /en-toute-intimite-dans-lemission-de-marc-leval-sur-abc-talk/
- /exclusif-je-vous-donne-rendez-vous-en-une-du-prochain-be-booda/
- /formez-vous-a-distance-a-lhypnose-a-lefh/
- /les-inscriptions-en-psychopathologie-sont-ouvertes-pour-2023/
- /les-secrets-du-ciel-2/
- /lhypnose-regressive-au-cinema-tournee-avec-abc-talk/
- /mes-conferences-au-festival-on-ne-vous-demande-pas-dy-croire/
- /moove-and-chill-tyrosse-12-septembre/
- /ouverture-de-la-caverne-celeste-notre-boutique-dobjets-esoteriques-et-spirituels/
- /passage-sur-abc-talk-de-la-transe-hypnotique-a-la-transe-mediumnique/
- /programme-inedit-guerison-geno-karmique/
- /reouverture-academie-du-spirituel-26-mai/
- /sortie-de-devenez-medium/
- /sortie-de-la-formation-feminin-sacre-et-sexualite-sacree/
- /sortie-de-mon-livre-petit-declaration-damour-a-linvisible/
- /sortie-du-livre-revelez-vos-pouvoirs-de-chaman/
- /stage-coeur-chaman-du-17-au-22-mai-2026/
- /stage-de-therapie-intensive-en-ardeche/
- /stage-de-therapie-transpersonnelle-edition-2022/
- /trophee-des-createurs-youtube/
- /week-end-secrets-du-ciel-pouillon-21-22-novembre/
- /formations/actu/
- /formations/blog/
- /formations/et-aussi/
- /formations/non-classe/
- /formations/se-former/
- /application/oracle/
- /application/test-de-personnalite/
- /application/vie-anterieure/
- /formations/actu/page/2/
- /formations/actu/page/3/

La réponse originale supplémentaire /formations/actu/page/4/, également conservée, contient les mêmes identifiants mais correspond à une liste vide qui n’a pas été ajoutée au projet. Les quatre réponses de redirection du point C du lot 3 ne contiennent aucun de ces codes.

### État du branchement

Les identifiants, l’initialisation Google et l’inventaire Meta sont préparés dans le projet. La règle autorise exclusivement fredericbarbey.com et www.fredericbarbey.com : aucun sous-domaine supplémentaire, aucune adresse lovable.app, aucun aperçu local. Elle exige aussi une permission de consentement et bloque un signal de refus du navigateur. Huit tests vérifient ces règles.

Les codes ne sont pas encore chargés, même sur les deux domaines autorisés : il manque la décision de consentement. Je n’ai pas recopié comme collecte active les options de rapprochement automatique et d’envoi serveur de Meta : les pages de spiritualité et thérapie peuvent révéler des informations sensibles que Meta interdit de transmettre. Il faut vérifier les restrictions du compte Meta avant tout chargement du pixel, même après consentement. Aucun envoi vers l’ancien WordPress n’est ajouté. Aucun événement de conversion n’est créé ni testé.

La proposition est un bandeau de consentement sur les domaines autorisés, demandant séparément la mesure d’audience et la publicité ; les visiteurs concernés ne seraient mesurés qu’après leur accord. L’autre possibilité est de ne pas ajouter de bandeau et de désactiver ces codes dans les régions où le consentement est requis ou indéterminé. Les restrictions de Meta restent à vérifier dans les deux cas.

Les règles varient selon les pays des visiteurs : il appartient au responsable du site de valider cette décision avec un conseil compétent.

Les statistiques natives de Lovable sont distinctes de ces codes d’origine ; leurs réglages n’ont pas été modifiés.

## 4. Vérifications et limites

Neuf tests passent : huit tests de protection de domaine/permission et le test de navigation existant. Aucun e-mail d’essai et aucun rendez-vous Itiaki créé. Aucune publication effectuée.

L’activation des codes, leur réception chez Google/Meta et le fonctionnement d’envoi du contact restent non vérifiés, volontairement en attente des décisions et accords requis.

Source des conditions d’envoi : https://docs.lovable.dev/features/custom-emails
Méthode d’audit et de précaution : compétence ad-tracking.
