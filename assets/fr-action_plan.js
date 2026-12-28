/* Follow-up choices for entry-based actions. All answers stay on this page. */
((root) => {
'use strict';
const choices=Object.create(null);
const set=(slugs,question,yes,ready,no,missing)=>{
  for(const slug of slugs.split(' '))choices[slug]=[question,yes,ready,no,missing];
};
set('old-age-security-pension-oas',"Service Canada a-t-il confirmé la date de début de votre pension?",
  "J’ai une date de début","Vérifiez la date indiquée dans votre lettre. Si vous touchez déjà la pension, comparez les versements avec votre relevé de Service Canada.",
  "Je dois vérifier","Cherchez la lettre envoyée vers votre 64ᵉ anniversaire. Si vous ne l’avez jamais reçue, demandez à Service Canada si vous devez présenter une demande.");
set('guaranteed-income-supplement-gis',"Recevez-vous la pension de la Sécurité de la vieillesse?",
  "Je touche la pension","Vérifiez le seuil de revenu de votre ménage. Excluez la pension de la Sécurité de la vieillesse et le supplément. Si vous avez un conjoint, vérifiez quelle pension il reçoit.",
  "Pas encore","Vérifiez d’abord la date de début de votre pension de la Sécurité de la vieillesse. Il faut toucher cette pension pour recevoir le supplément.");
set('employee-stock-option-deduction',"Votre T4 indique-t-il une déduction pour options?",
  "Je vois une déduction","Saisissez les codes tels qu’ils figurent sur le T4. Si vous avez importé le feuillet, vérifiez la déduction avant de l’ajouter à la main.",
  "Je vois seulement un avantage","Demandez au service de la paie si les options donnent droit à une déduction et si votre T4 doit être corrigé. Gardez le relevé d’exercice des options.");
set('indian-act-section-87-tax-exemption',"Le service de la paie a-t-il déterminé la part exonérée de votre salaire?",
  "La paie l’a vérifiée","Comparez le montant exonéré à la case 71 du T4 avec vos talons de paie. Séparez les parts imposable et exonérée.",
  "Je dois vérifier","Notez vos lieux de travail, votre lieu de résidence et celui de votre employeur. Demandez au service de la paie de les vérifier selon les lignes directrices de l’ARC.");
set('quebec-amount-for-a-person-living-alone',"Avez-vous habité avec un autre adulte en 2026, même brièvement?",
  "Oui, avec un autre adulte","Un colocataire exclut généralement ce montant. Pour un enfant ou petit-enfant majeur aux études à temps plein, vérifiez le programme d’études et la case A du relevé 8.",
  "Aucun autre adulte","Vérifiez que vous avez tenu un logement toute l’année 2026. Vous pouvez y avoir habité avec des enfants mineurs. Remplissez l’annexe B de la déclaration du Québec.");
set('quebec-grocery-and-energy-payment',"Avez-vous produit votre déclaration du Québec de 2024?",
  "J’ai produit celle de 2024","Consultez l’avis du crédit pour solidarité de juillet 2025 à juin 2026. Cherchez un dépôt ou un chèque distinct à partir de juin 2026. Aucune demande distincte n’est nécessaire.",
  "Je ne l’ai pas produite","Produisez la déclaration du Québec de 2024 au plus tard le 31 décembre 2028. Si vous avez reçu de l’aide financière de dernier recours en décembre 2024, vérifiez l’exception.");
set('b-c-home-owner-grant',"Avez-vous demandé la subvention de la C.-B. pour 2026?",
  "J’ai fait la demande cette année","Vérifiez l’état de votre demande et le solde de vos taxes foncières. Gardez le numéro de confirmation.",
  "Je dois faire la demande","Utilisez votre avis de taxes foncières pour faire la demande auprès de la C.-B. Il faut la refaire chaque année, même si la banque paie les taxes.");
set('b-c-property-tax-deferment',"Avez-vous d’abord vérifié la subvention?",
  "J’ai vérifié la subvention","À partir du solde de vos taxes foncières, comparez les intérêts et les modalités du prêt avec le coût d’un paiement immédiat.",
  "Quelle subvention?","Vérifiez la subvention aux propriétaires de la C.-B. Elle réduit vos taxes. Si vous reportez le solde, vous contractez un emprunt garanti par votre maison, à rembourser avec intérêts.");
set('saskatchewan-first-time-home-buyers-tax-credit',"L’habitation est-elle en Saskatchewan?",
  "En Saskatchewan","Vérifiez les dates d’achat et d’emménagement. En cas d’achat à plusieurs, convenez du partage du montant provincial avant de produire vos déclarations.",
  "Dans une autre province","Le crédit de la Saskatchewan exige une habitation dans cette province. Vérifiez séparément le montant fédéral pour l’achat d’une habitation.");
set('basic-personal-amount',"Avez-vous commencé votre déclaration de revenus de 2026?",
  "J’ai commencé","Inscrivez votre revenu et vos dates de résidence au Canada. Cherchez le « montant personnel de base » dans la déclaration fédérale. Le logiciel l’inclut généralement d’office.",
  "Pas encore","Mettez de côté vos feuillets de salaire, de pension, d’intérêts et d’autres revenus. Si vous avez gagné peu ou n’avez eu aucun revenu, vérifiez auprès de l’ARC si vous devez produire une déclaration. Cela peut vous permettre de continuer à recevoir des prestations.");
set('age-amount-for-people-65-and-older',"La bonne date de naissance figure-t-elle dans votre déclaration?",
  "Oui","Inscrivez vos autres revenus. Le logiciel utilise votre âge et votre revenu pour calculer le crédit. Si vous ne pouvez pas l’utiliser en entier, vérifiez si votre partenaire peut demander le reste.",
  "Je n’ai pas vérifié","Commencez par la section des renseignements personnels. Vérifiez votre date de naissance avant de vérifier le montant en raison de l’âge.");
set('b-c-property-transfer-tax-exemption-for-first-time-buyers ontario-land-transfer-tax-refund-for-first-time-buyers',"Votre avocat ou votre notaire a-t-il déjà demandé le montant à la conclusion de la vente?",
  "Oui","Vérifiez la somme reçue sur l’état des ajustements à l’achat. Gardez ce document avec l’acte de transfert enregistré et la date de votre emménagement. Vérifiez les exigences concernant l’occupation de l’habitation.",
  "Non ou je ne sais pas","Demandez à la personne qui a inscrit votre achat le détail des droits calculés. Si l’allègement manque, demandez comment le réclamer et avant quelle date.");
set('p-e-i-transfer-tax-exemption-for-first-time-buyers',"Avez-vous signé la déclaration de premier acheteur?",
  "Oui","Gardez la déclaration signée et l’acte enregistré. Notez la date d’emménagement afin de vérifier la durée d’occupation exigée par la province.",
  "Non ou je ne sais pas","Demandez à la personne qui inscrit votre acte ce qu’il faut pour la déclaration sous serment. Préparez les documents d’achat avant la signature.");
set('b-c-renters-tax-credit manitoba-renters-affordability-tax-credit',"Avez-vous vos documents de location pour chaque adresse?",
  "Je les ai","Notez pour chaque logement l’adresse, les mois d’occupation, le loyer payé et le nom du propriétaire. Utilisez cette liste pour la section sur le loyer de votre déclaration provinciale.",
  "Il me manque un document","Demandez un relevé de loyer au propriétaire. Comparez les dates et les paiements au bail et aux relevés bancaires, y compris pour les mois de déménagement.");
set('business-accounting-and-legal-fees',"La facture indique-t-elle quels honoraires concernent l’entreprise?",
  "Oui","Pour les frais courants de tenue de livres ou les honoraires professionnels, utilisez la part de la facture qui concerne l’entreprise. Séparez les services personnels et les frais d’acquisition d’un bien.",
  "Ce n’est pas clair","Demandez au comptable ou au juriste une facture qui distingue les services professionnels, les services personnels et tout achat immobilier. Conservez le détail avec la preuve de paiement.");
set('business-use-of-a-personal-vehicle',"Avez-vous un registre de vos déplacements professionnels?",
  "J’ai un registre","Utilisez-le pour additionner les kilomètres parcourus pour le travail. Comparez-les au kilométrage total de l’année avant de répartir vos dépenses automobiles.",
  "Il me manque des déplacements","Retrouvez les rendez-vous datés, les renseignements sur les déplacements et les lectures du compteur kilométrique. Commencez à tenir un registre et vérifiez les preuves acceptées par l’ARC avant de demander des dépenses pour des déplacements antérieurs.");
set('gst-hst-input-tax-credits',"Les factures indiquent-elles la TPS ou la TVH que vous avez payée?",
  "Oui","Vérifiez que les achats servent à votre entreprise et que la facture contient les renseignements exigés par l’ARC. Inscrivez la part admissible dans la déclaration de TPS/TVH.",
  "Non ou je ne sais pas","Demandez aux fournisseurs des factures détaillées qui indiquent la taxe. Vérifiez si votre entreprise est inscrite à la TPS/TVH et si l’achat est admissible.");
set('home-workspace-for-the-self-employed',"Savez-vous quelle part du logement sert au travail?",
  "Oui","Conservez les mesures du bureau et du logement entier. Pour une pièce partagée, notez le temps consacré au travail. Utilisez ces données pour répartir les factures admissibles.",
  "Pas encore","Mesurez votre espace de travail et le logement entier. Pour une pièce partagée, notez le temps où elle sert au travail. Réunissez vos factures de loyer ou de services publics et vérifiez si l’espace est admissible.");
set('canada-child-benefit',"Avez-vous déjà fait la demande d’allocation canadienne pour enfants?",
  "Oui","Relisez le dernier avis de prestations pour enfants de l’ARC. Avisez l’ARC si la personne qui prend soin de l’enfant change et gardez vos déclarations à jour.",
  "Non ou je ne sais pas","Vérifiez si vous avez fait la demande en déclarant la naissance. Sinon, la personne qui prend principalement soin de l’enfant peut la faire dans Mon dossier de l’ARC ou par la poste.");
set('alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit',"Recevez-vous déjà l’allocation canadienne pour enfants?",
  "Oui",'Check your latest CRA child benefit notice for the provincial or territorial payment. You and a spouse or common-law partner, if you have one, need up-to-date tax returns.',
  "Non ou je ne sais pas","Vérifiez si l’enfant est inscrit à l’allocation canadienne pour enfants auprès de l’ARC. Commencez par cette inscription et produisez votre déclaration. L’ARC vérifie aussi la prestation provinciale à partir de ces renseignements.");
set('canada-disability-benefit-for-adults',"Votre approbation de l’ARC pour le crédit d’impôt pour personnes handicapées est-elle encore valide?",
  "Ma demande est approuvée","Relevez les années visées par l’approbation. Vérifiez les conditions d’âge et de déclaration pour la prestation aux adultes, puis faites une demande à Service Canada. L’approbation de l’ARC ne déclenche pas à elle seule le versement.",
  "Non ou je ne sais pas","Cherchez la décision sur le crédit pour personnes handicapées dans Mon dossier de l’ARC. Sans approbation, examinez d’abord la demande de crédit avant de demander la prestation pour adultes.");
set('child-disability-benefit',"L’enfant est-il admissible au crédit d’impôt pour personnes handicapées selon l’ARC?",
  "Oui","Vérifiez si l’enfant est aussi inscrit à l’allocation canadienne pour enfants. Si les deux conditions sont remplies, cherchez la prestation pour enfants handicapés sur votre avis de l’ARC.",
  "Non ou je ne sais pas","Vérifiez les années d’approbation de l’enfant auprès de l’ARC. Si la demande reste à faire, commencez la demande de crédit pour personnes handicapées et vérifiez aussi l’inscription aux prestations pour enfants.");
set('disability-tax-credit',"L’ARC a-t-elle approuvé le crédit d’impôt pour personnes handicapées pour 2026?",
  "Oui","Vérifiez qui peut demander le crédit et quelles années l’approbation couvre. Pour une année antérieure, voyez si l’ARC a déjà modifié la déclaration.",
  "Non ou je ne sais pas","Consultez l’avis dans Mon dossier de l’ARC. Si vous devez présenter une demande, remplissez votre partie et faites remplir l’autre par un professionnel de la santé autorisé à attester les effets de votre problème de santé.");
set('canada-education-savings-grant quebec-education-savings-incentive-qesi',"Le fournisseur du REEE de votre enfant a-t-il demandé la subvention?",
  "Oui","Vérifiez les subventions réellement versées sur le relevé. Si l’enfant a plusieurs régimes, comparez les cotisations et les subventions avant d’ajouter de l’argent.",
  "Non ou je ne sais pas","Demandez au fournisseur du régime s’il offre cette subvention pour votre enfant et ce qu’il lui faut pour la demander. Vérifiez les subventions déjà versées avant de choisir le montant du dépôt.");
set('canada-learning-bond',"L’enfant a-t-il déjà un régime d’épargne-études?",
  "Oui","Demandez au fournisseur de réclamer le Bon d’études canadien, puis vérifiez le relevé du régime. Vous n’avez pas à cotiser pour recevoir le bon.",
  "Pas encore","Demandez à un fournisseur de REEE comment ouvrir le régime et demander le Bon d’études canadien. Vous n’avez pas à cotiser pour recevoir le bon.");
set('registered-education-savings-plan-resp',"Existe-t-il déjà un REEE pour l’enfant?",
  "Oui","Réunissez les relevés de tous les régimes de l’enfant. Vérifiez le total des cotisations avant d’en faire d’autres et demandez au fournisseur quelles subventions il peut demander.",
  "Pas encore","Demandez à une banque ou à un fournisseur de REEE comment ouvrir le régime et quelles subventions il peut demander. Vérifiez si des proches ont déjà un régime pour le même enfant.");
set('canada-employment-amount',"Avez-vous le T4 de chaque emploi?",
  "J’ai mes feuillets","Saisissez chaque T4 une seule fois. Si le logiciel les a importés, comparez-les à vos copies. Vérifiez ensuite le montant canadien pour emploi.",
  "Il me manque un feuillet","Demandez un T4 à votre employeur ou consultez Mon dossier de l’ARC. Faites la liste de vos emplois pour repérer un feuillet manquant.");
set('canada-groceries-and-essentials-benefit new-brunswick-harmonized-sales-tax-credit nova-scotia-affordable-living-tax-credit p-e-i-essentials-benefit',"Avez-vous produit la déclaration servant au calcul de ce versement?",
  "Oui","Vérifiez les dates et le montant sur votre avis de prestations de l’ARC. Si vous avez un conjoint ou une conjointe, assurez-vous que sa déclaration a aussi été produite.",
  "Non ou je ne sais pas","Vérifiez la période de versement sur la fiche, puis l’année de la déclaration utilisée. Produisez cette déclaration même si vous n’avez eu aucun revenu. Votre conjoint ou conjointe doit aussi en produire une.");
set('canada-workers-benefit quebec-work-premium',"Avez-vous reçu une partie de cette prestation à l’avance?",
  "J’ai reçu une avance","Trouvez le feuillet ou l’avis de versement anticipé. Saisissez-le avec votre revenu de travail dans le logiciel afin de compter l’avance une seule fois.",
  "Non ou je ne sais pas","Vérifiez d’abord vos avis de versement. Entrez vos revenus d’emploi ou d’entreprise et, s’il y a lieu, le revenu de votre partenaire. Le logiciel pourra alors vérifier votre admissibilité.");
set('ontario-lift-credit',"Avez-vous saisi le salaire de tous vos emplois?",
  "Oui","Si vous avez un conjoint ou une conjointe, ajoutez ses renseignements fiscaux. Vérifiez le crédit ontarien pour les travailleurs à faible revenu dans votre logiciel.",
  "Pas encore","Réunissez vos T4 et comparez-les aux feuillets importés par le logiciel. Inscrivez chaque emploi une seule fois avant de vérifier ce crédit ontarien.");
set('caregiver-amount-for-a-child-under-18',"Avez-vous les renseignements sur les soins fournis à l’enfant?",
  "Oui","Inscrivez les renseignements sur l’enfant dans la section des aidants. Gardez l’attestation médicale demandée par l’ARC et vérifiez si quelqu’un d’autre demande un montant pour cet enfant.",
  "Pas encore","Notez les soins dont l’enfant a besoin et à quel moment. Consultez la fiche pour connaître les conditions d’âge et de soins et savoir si l’ARC exige une attestation médicale.");
set('caregiver-amount-for-a-partner-or-eligible-adult-dependant caregiver-amount-for-another-adult-relative northwest-territories-caregiver-amount quebec-tax-credit-for-caregivers',"Avez-vous réuni les renseignements sur la personne à votre charge?",
  "Je les ai","Vérifiez les critères de la fiche à partir de l’âge, du revenu et des dates de soins. Si une autre personne fournit aussi de l’aide, comparez les demandes avant de produire les déclarations.",
  "Il me faut les renseignements","Notez les dates, le lieu de résidence et l’aide fournie à la personne. Avant de demander le montant, retrouvez le revenu ou l’attestation médicale exigés sur la fiche.");
set('manitoba-primary-caregiver-tax-credit',"Êtes-vous inscrit auprès du Manitoba comme aidant de cette personne?",
  "Oui","Conservez la confirmation d’inscription et les dates d’aide non rémunérée. Vérifiez à partir de quand vous pouvez demander le crédit pour aidants dans votre déclaration du Manitoba.",
  "Non ou je ne sais pas","Vérifiez d’abord les conditions d’inscription des personnes proches aidantes auprès de la province. Notez le nom de la personne aidée et les dates où vous lui avez fourni de l’aide sans rémunération.");
set('charitable-donations-and-gifts',"Avez-vous un reçu officiel de don?",
  "Je l’ai","Utilisez le « montant admissible » indiqué sur le reçu. Avant de l’inscrire, vérifiez si vous ou votre partenaire avez déjà demandé ce don.",
  "Il me faut une copie","Demandez une copie du reçu officiel à l’organisme. Un relevé de carte de crédit peut aider à retrouver le don, mais ne remplace pas le reçu.");
set('child-care-expenses ontario-childcare-access-and-relief-from-expenses-credit',"Avez-vous des reçus indiquant qui a fourni les services de garde?",
  "Oui","Vérifiez si les reçus indiquent l’enfant, le fournisseur, les dates de garde et les frais. Inscrivez d’abord les frais de garde au fédéral et vérifiez lequel des partenaires doit les déduire.",
  "Il me faut des reçus","Demandez à chaque fournisseur un reçu indiquant qui a assuré la garde, pour quel enfant, à quelles dates et pour quel montant. Tenez une liste par enfant.");
set('quebec-childcare-expense-tax-credit',"Avez-vous le reçu de frais de garde ou le relevé 24?",
  "Oui","Saisissez le relevé ou le reçu dans la section des frais de garde de votre déclaration du Québec. Incluez les versements anticipés déjà reçus.",
  "Il me faut une copie","Demandez un reçu ou une copie du relevé 24 au service de garde. Vérifiez sur vos avis de Revenu Québec si vous avez reçu des versements anticipés.");
set('federal-tuition-amount',"Votre établissement vous a-t-il remis un feuillet de frais de scolarité?",
  "Je l’ai","Inscrivez les frais et les mois d’études figurant sur le feuillet. Vérifiez les frais de scolarité inutilisés sur votre dernier avis de cotisation de l’ARC.",
  "Il me le faut","Consultez le portail de votre établissement ou demandez le certificat de frais de scolarité au registrariat. Une facture ordinaire peut comprendre des frais non admissibles.");
set('government-student-loan-interest',"Avez-vous le relevé d’intérêts de votre prêt étudiant gouvernemental?",
  "Oui","Inscrivez seulement les intérêts du prêt gouvernemental. Excluez les remboursements de capital et les intérêts d’un emprunt privé.",
  "Il me le faut","Consultez votre compte auprès du prêteur ou demandez le relevé annuel des intérêts. Vérifiez la part des intérêts avant d’inscrire un montant.");
set('first-home-savings-account-fhsa',"Avez-vous ouvert un compte d’épargne libre d’impôt pour l’achat d’une première propriété?",
  "Oui","Vérifiez les droits restants. Pour la déclaration, gardez la date d’ouverture et séparez les cotisations en espèces des transferts provenant d’un REER.",
  "Pas encore","Vérifiez d’abord l’âge, la résidence et les critères de premier acheteur. Si vous êtes admissible, ouvrez un CELIAPP auprès d’une banque ou d’une société de placement avant de compter des cotisations.");
set('first-time-home-buyers-gst-hst-rebate',"Le constructeur a-t-il déjà déduit le remboursement du prix?",
  "Oui","Cherchez le remboursement sur l’état des ajustements à l’achat. Gardez les documents du constructeur et vérifiez le montant déjà crédité avant toute nouvelle demande.",
  "Non ou je ne sais pas","Demandez l’état final au constructeur ou à la personne qui s’est occupée de la vente. Si le montant n’y a pas été crédité, consultez le formulaire de l’ARC qui correspond à votre achat.");
set('home-buyers-amount quebec-home-buyers-tax-credit',"Demandez-vous le montant avec une autre personne qui a acheté l’habitation?",
  "Nous avons acheté ensemble","Vérifiez quels acheteurs sont admissibles. Convenez de la part demandée par chacun et gardez cette répartition avec les documents d’achat.",
  "J’ai acheté sans coacheteur","Retrouvez les dates d’achat et d’emménagement. Vérifiez les conditions de premier acheteur. Si elles s’appliquent, inscrivez l’achat dans votre logiciel.");
set('manitoba-homeowners-affordability-tax-credit',"Le crédit figure-t-il déjà sur votre compte de taxes municipales?",
  "Le montant figure sur le compte","Gardez le compte qui indique la somme déjà appliquée. Ne demandez pas de nouveau ce montant dans votre déclaration.",
  "L’information manque ou n’est pas claire","Demandez le compte de taxes complet à la municipalité. Si le crédit n’y figure pas et que vous y avez droit, vérifiez la section Manitoba du logiciel.");
set('medical-expense-tax-credit',"Savez-vous combien vous avez payé après les remboursements d’assurance?",
  "Oui","Additionnez seulement les frais admissibles d’une même période de 12 mois se terminant dans l’année d’imposition. Excluez les frais déjà demandés ou remboursés.",
  "Pas encore","Réunissez les relevés de l’assureur et les reçus des fournisseurs. Comparez chaque facture au remboursement correspondant avant d’additionner votre part.");
set('refundable-medical-expense-supplement quebec-refundable-tax-credit-for-medical-expenses',"Avez-vous saisi vos frais médicaux ou vos frais de soutien liés à un handicap?",
  "Oui","Vérifiez votre revenu de travail et le revenu demandé dans la déclaration. Le logiciel se sert de ces montants et des frais admissibles pour calculer ce supplément.",
  "Pas encore","Repérez d’abord les frais médicaux ou de soutien liés à un handicap dans la déclaration. Réunissez aussi vos revenus de travail. Les frais médicaux seuls ne suffisent pas à établir l’admissibilité.");
set('moving-expenses-for-work-or-study',"Avez-vous comparé les distances à partir des deux logements?",
  "Oui","Si le déménagement répond aux critères de distance et de travail ou d’études, additionnez les frais de déménagement admissibles. Soustrayez les remboursements non imposables.",
  "Pas encore","Notez les adresses de l’ancien et du nouveau logement ainsi que du nouveau lieu de travail ou d’études. Comparez les plus courts trajets habituels ouverts au public pour voir si vous vous êtes rapproché d’au moins 40 km.");
set('nova-scotia-property-tax-rebate-for-seniors',"Avez-vous une preuve du paiement intégral de vos taxes municipales?",
  "Oui","Joignez le compte acquitté et la preuve de propriété à la demande. Vérifiez les autres règles de la Nouvelle-Écosse avant l’envoi.",
  "Il me faut une preuve","Demandez à la municipalité le compte de taxes et un relevé des paiements. En attendant, vérifiez la date limite et les pièces requises pour la demande.");
set('ontario-energy-and-property-tax-credit',"Avez-vous les frais de logement de l’année indiquée sur la fiche?",
  "J’ai les documents","Utilisez les reçus de loyer ou le compte de taxes municipales de votre résidence principale. Vérifiez la période de versement et inscrivez les frais sur le formulaire ON-BEN correspondant.",
  "Il me faut les documents","Demandez un relevé de loyer ou une copie du compte d’impôts fonciers. Notez les dates d’occupation de chaque logement et vérifiez l’année des documents demandés.");
set('pension-income-amount pension-income-splitting',"Avez-vous vos feuillets de pension?",
  "Je les ai","Saisissez chaque feuillet de pension et vérifiez les versements admissibles. Si vous fractionnez le revenu de pension avec votre partenaire, comparez les deux déclarations et utilisez la même répartition.",
  "Il me manque un feuillet","Demandez le feuillet manquant à l’administrateur du régime et précisez le type de pension. À elles seules, les prestations du RPC, du RRQ et de la SV ne donnent pas droit au montant pour revenu de pension.");
set('quebec-home-support-services-for-seniors',"Vos factures indiquent-elles séparément les services à domicile?",
  "Oui","Comparez les services admissibles aux montants payés. Inscrivez les versements anticipés dans la section québécoise du crédit pour maintien à domicile.",
  "Il me faut le détail","Demandez des factures détaillées au fournisseur et rassemblez vos preuves de paiement. Vérifiez les règles pour votre type de logement avant d’indiquer un total.");
set('quebec-senior-assistance-tax-credit',"Avez-vous consulté votre avis de cotisation du Québec?",
  "J’ai l’avis","Repérez le crédit d’impôt pour soutien aux aînés et conservez l’avis. Si vous le partagez avec votre partenaire, vérifiez que les deux déclarations concordent.",
  "Pas encore","Produisez votre déclaration du Québec et, s’il y a lieu, vérifiez que votre partenaire a aussi produit la sienne. Consultez l’avis du Québec à sa réception.");
set('quebec-shelter-allowance',"Avez-vous vos factures de logement ou votre bail?",
  "Oui","Comparez les frais de logement reconnus par le Québec au revenu de l’année indiquée sur la fiche. Si vous remplissez les conditions de revenu et celles concernant l’âge ou les enfants, présentez une demande distincte à Revenu Québec.",
  "Pas encore","Demandez une copie du bail ou rassemblez les factures du logement et les preuves de revenu. Avant d’additionner vos dépenses, vérifiez les pièces exigées sur la demande d’allocation-logement.");
set('quebec-solidarity-tax-credit',"Avez-vous le document relatif à votre logement au 31 décembre?",
  "Oui","Vérifiez l’adresse au 31 décembre dans votre déclaration du Québec. Utilisez le relevé de logement du propriétaire pour une location admissible ou le compte de taxes municipales si le logement vous appartenait.",
  "Il me le faut","Si vous étiez locataire, demandez le relevé 31 au propriétaire. Si vous étiez propriétaire, demandez le compte de taxes à la municipalité. Vérifiez si le logement est admissible.");
set('quebec-tax-credit-for-access-to-homeownership',"Avez-vous une preuve du paiement intégral des droits de mutation municipaux?",
  "Oui","Conservez ensemble le compte, la preuve de paiement et l’acte de propriété. Inscrivez tout versement anticipé déjà reçu lorsque le logiciel vous demande les renseignements sur ce crédit du Québec.",
  "Il me faut une preuve","Demandez à la municipalité le compte de droits de mutation et la preuve de paiement. Avant de faire une demande, vérifiez les critères relatifs à une première habitation ou à un handicap.");
set('rrsp-contribution-deduction',"Avez-vous votre dernier avis de cotisation de l’ARC et vos reçus de REER?",
  "J’ai les deux","Comparez les reçus à votre maximum déductible établi par l’ARC et à vos cotisations récentes. Saisissez tous les reçus, puis choisissez le montant à déduire cette année.",
  "Il m’en manque un","Consultez le dernier avis dans Mon dossier de l’ARC et demandez à votre banque les reçus REER manquants. Vérifiez les cotisations déjà versées avant d’en faire d’autres.");
set('rrsp-home-buyers-plan',"Avez-vous parlé du Régime d’accession à la propriété avec le fournisseur de votre REER?",
  "Oui","Utilisez les documents de retrait du fournisseur pour le Régime d’accession à la propriété. Conservez la convention d’achat et surveillez l’échéancier des remboursements sur votre avis de cotisation de l’ARC.",
  "Pas encore","Avant tout retrait, demandez au fournisseur quel formulaire du Régime d’accession à la propriété utiliser. Vérifiez les critères de premier acheteur et les règles de remboursement.");
set('tax-free-savings-account-tfsa',"Avez-vous vérifié les cotisations à chacun de vos CELI?",
  "Oui","Comparez vos cotisations et retraits aux renseignements de l’ARC. Avant de cotiser, tenez compte des opérations récentes qui ne sont peut-être pas encore affichées.",
  "Pas encore","Réunissez les relevés de tous vos CELI. Dressez la liste des dates et des montants de cotisation et de retrait, puis vérifiez les droits disponibles avant de cotiser.");
set('union-dues-and-mandatory-professional-fees',"Les cotisations figurent-elles déjà sur votre feuillet d’emploi?",
  "Oui","Saisissez d’abord le feuillet. Comparez-le au reçu de cotisations et ajoutez seulement un montant admissible qui n’y figure pas déjà.",
  "Non ou je ne sais pas","Demandez un reçu au syndicat ou à l’ordre professionnel. Comparez-le aux cotisations indiquées sur votre feuillet d’emploi avant d’ajouter un montant.");
set('nova-scotia-childrens-sports-and-arts-tax-credit p-e-i-childrens-wellness-tax-credit quebec-tax-credit-for-childrens-activities saskatchewan-active-families-benefit yukon-childrens-arts-amount yukon-childrens-fitness-tax-credit',"Votre enfant a-t-il participé à une activité que vous avez payée?",
  "Oui","Retrouvez le reçu indiquant le nom de l’enfant, le programme, les dates et les frais. Vérifiez sur la fiche les conditions d’âge et de programme avant d’inscrire la part admissible.",
  "Non ou je ne sais pas","Consultez la liste officielle des programmes. Si aucun ne correspond, passez cette étape. Sinon, demandez à l’organisateur un reçu et les dates de l’activité.");
set('newfoundland-and-labrador-physical-activity-tax-credit',"Avez-vous payé pour participer à un programme d’activité physique?",
  "Oui","Demandez le reçu indiquant le nom de la personne inscrite, le programme et les frais. Vérifiez les frais admissibles et soustrayez les remboursements.",
  "Non ou je ne sais pas","Consultez la liste provinciale des programmes admissibles. Si ni vous ni un membre de votre famille n’avez payé pour un de ces programmes, passez cette étape.");
set('newfoundland-and-labrador-disability-benefit',"L’ARC a-t-elle déjà approuvé votre demande de crédit d’impôt pour personnes handicapées?",
  "Ma demande est approuvée","Retrouvez l’approbation et les années visées. Vérifiez si votre déclaration a été produite, puis cherchez la décision relative à la prestation provinciale.",
  "Non ou je ne sais pas","Consultez la décision dans Mon dossier de l’ARC. Si vous n’avez pas d’approbation, vérifiez d’abord les critères du crédit d’impôt fédéral pour personnes handicapées. La province utilise cette approbation.");
set('newfoundland-and-labrador-seniors-benefit',"Avez-vous consulté l’avis de versement de l’ARC?",
  "J’ai l’avis","Comparez les dates de versement à la période indiquée sur la fiche. Vérifiez le revenu dans votre déclaration et, s’il y a lieu, dans celle de votre partenaire.",
  "Pas encore","Avez-vous produit la déclaration servant à ce versement, de même que votre partenaire, s’il y a lieu? Cherchez l’avis de prestations dans Mon dossier de l’ARC.");
set('saskatchewan-graduate-retention-program',"Avez-vous un certificat du programme de rétention des diplômés?",
  "Oui","Vérifiez les renseignements sur le diplôme qui figurent sur le certificat et saisissez-les dans le logiciel de la Saskatchewan. Gardez une copie avec vos documents de scolarité.",
  "Il me faut le certificat","Demandez à votre établissement ou à la Saskatchewan si votre programme donne droit au certificat de rétention des diplômés. Le feuillet de scolarité ordinaire ne suffit pas à établir le crédit.");
set('northwest-territories-cost-of-living-tax-credit nunavut-cost-of-living-tax-credit',"Habitiez-vous dans le territoire le 31 décembre?",
  "Oui","Inscrivez le territoire et votre revenu dans le logiciel. Consultez la section des crédits territoriaux pour voir le calcul et vérifier si vous avez droit à un supplément.",
  "Non ou je ne sais pas","Vérifiez votre adresse et les dates de déménagement avant de choisir le territoire dans le logiciel. En cas de déménagement vers la fin de l’année, consultez les règles de résidence officielles.");
set('nunavut-amount-for-young-children',"L’un des enfants dont vous aviez la garde respectait-il la limite d’âge?",
  "Oui","Saisissez la date de naissance de l’enfant dans la déclaration du Nunavut. Si les deux partenaires sont admissibles, vérifiez qui doit demander le montant en premier.",
  "Je dois vérifier","Comparez la date de naissance de l’enfant à l’âge et à la date indiqués sur la fiche. Si l’enfant dépasse la limite d’âge, passez cette étape.");
set('quebec-career-extension-tax-credit',"Avez-vous touché un revenu de travail après vos 65 ans?",
  "Oui","Si vous avez eu 65 ans pendant l’année, séparez le salaire gagné avant et après votre anniversaire. Inscrivez la part admissible pour le crédit d’impôt pour prolongation de carrière du Québec.",
  "Non ou je ne sais pas","Comparez la date de votre anniversaire aux dates travaillées. Pour ce crédit, les prestations de retraite ne constituent pas, à elles seules, un revenu de travail.");
set('alberta-seniors-property-tax-deferral',"Envisagez-vous d’emprunter pour payer vos impôts fonciers?",
  "Oui","Lisez les conditions du prêt et le taux d’intérêt de l’Alberta. Si vous demandez le prêt, préparez votre compte d’impôts fonciers et vos titres de propriété.",
  "Non ou je ne sais pas","Ce programme permet aux propriétaires admissibles de reporter le paiement au moyen d’un prêt. Vérifiez le taux d’intérêt et le moment du remboursement avant de faire une demande.");
set('new-brunswick-seniors-home-renovation-tax-credit home-accessibility-tax-credit',"Avez-vous payé des travaux pour rendre le logement plus sécuritaire ou plus accessible?",
  "Oui","Retrouvez la facture détaillée, la preuve de paiement et la description des travaux. Avant d’inscrire le montant, vérifiez les travaux admissibles et soustrayez tout remboursement reçu.",
  "Non ou je ne sais pas","Vérifiez les exemples de travaux durables dans les règles officielles. Si les travaux semblent admissibles, demandez une facture qui les distingue de l’entretien courant.");
set('northern-residents-deductions',"Votre localité figure-t-elle dans la liste de l’ARC des zones nordiques ou intermédiaires?",
  "Oui","Vérifiez si vous avez habité assez longtemps dans une zone visée. Rassemblez les adresses et les dates. Pour des frais de déplacement, tenez aussi un dossier distinct des voyages.",
  "Je dois vérifier","Cherchez votre localité dans la liste officielle des zones de l’ARC ci-dessous. La province ou le territoire ne suffit pas à confirmer l’admissibilité du logement.");
set('amount-for-an-eligible-dependant',"La personne à votre charge habitait-elle avec vous?",
  "Oui","Réunissez les dates de cohabitation, le revenu de la personne et toute entente de soutien. Vérifiez les critères de lien familial et d’état civil ainsi que les demandes possibles d’une autre personne.",
  "Non ou je ne sais pas","Vérifiez d’abord les conditions de cohabitation et les exceptions. Un lien familial ne suffit pas pour demander le montant.");
set('canada-training-credit',"Connaissez-vous votre plafond disponible du crédit canadien pour la formation?",
  "Oui","Inscrivez les frais de scolarité ou d’examen admissibles dans le logiciel. Comparez le résultat au plafond indiqué sur votre dernier avis de cotisation de l’ARC.",
  "Je dois vérifier","Retrouvez le plafond du crédit canadien pour la formation sur votre dernier avis de cotisation ou dans Mon dossier de l’ARC. Vérifiez ensuite l’admissibilité des frais de cours ou d’examen.");
set('tuition-transfer-to-a-parent-or-grandparent',"La personne aux études a-t-elle inscrit son feuillet de scolarité dans sa propre déclaration?",
  "Oui","Consultez la déclaration de l’étudiant ou de l’étudiante pour connaître les frais de scolarité de l’année encore transférables. Cette personne choisit le montant et le proche inscrit exactement le même.",
  "Pas encore","Commencez par le feuillet de scolarité et la déclaration de l’étudiant ou de l’étudiante. Le parent ou le grand-parent doit attendre que le montant soit calculé et que le transfert soit signé.");
set('rdsp-disability-savings-grant-and-bond',"La personne a-t-elle déjà un régime d’épargne-invalidité?",
  "Oui","Demandez à l’établissement qui détient le REEI s’il a demandé la subvention et le bon. Avant de retirer de l’argent, vérifiez les relevés et les règles de remboursement.",
  "Pas encore","Vérifiez l’approbation du crédit pour personnes handicapées et les conditions d’âge et de résidence du régime. Si elles sont remplies, demandez à une banque qui offre des REEI comment ouvrir un régime et demander les subventions ou les bons.");
set('cpp-or-qpp-contributions-on-self-employment-income',"Avez-vous saisi à la fois votre revenu d’entreprise et vos autres revenus d’emploi?",
  "Oui","Une fois les dépenses d’entreprise admissibles inscrites, vérifiez les cotisations au régime de rentes dans le logiciel. Il répartit les montants entre les différentes lignes.",
  "Pas encore","Réunissez les pièces justifiant les revenus et dépenses de l’entreprise et les feuillets de vos employeurs. Le logiciel a besoin des deux pour calculer les cotisations au régime de rentes.");
set('gst-hst-small-supplier-threshold',"Avez-vous additionné vos ventes pour chaque trimestre civil?",
  "Oui","Comparez vos ventes aux deux critères de la fiche sur la TPS/TVH. Si vous dépassez le seuil, vérifiez quand vous devez vous inscrire et commencer à facturer la taxe.",
  "Pas encore","Regroupez par trimestre civil les ventes qui comptent dans le calcul du seuil de la TPS/TVH. Vérifiez ensuite si vous devez vous inscrire et facturer la taxe.");
set('spouse-or-common-law-partner-amount',"Connaissez-vous le revenu indiqué dans la déclaration de votre partenaire?",
  "Oui","Inscrivez le revenu net déclaré par votre partenaire, même s’il est nul. Vérifiez la période où vous avez subvenu à ses besoins et si le logiciel accorde le crédit.",
  "Je dois vérifier","Demandez à votre partenaire le revenu inscrit sur sa déclaration. Vous produisez chacun votre propre déclaration. Si vous n’avez pas le montant, revenez à cette étape plus tard.");
set('quebec-independent-living-tax-credit-for-seniors',"Avez-vous une facture détaillée pour l’équipement ou les soins?",
  "Oui","Vérifiez si l’achat ou les soins figurent sur la liste du Québec. Inscrivez seulement les frais admissibles et gardez la facture avec la preuve de paiement.",
  "Pas encore","Demandez une facture au fournisseur ou au prestataire de soins qui précise ce que vous ou votre partenaire avez payé. Vérifiez ce bien ou service dans les règles du Québec.");
set('unused-disability-amount-from-a-dependant',"Votre proche a-t-il calculé le crédit dans sa propre déclaration?",
  "Oui","Vérifiez la part que votre proche n’a pas pu utiliser. Si votre lien avec cette personne et le soutien fourni respectent les critères, inscrivez seulement le montant que vous pouvez demander.",
  "Pas encore","Retrouvez l’approbation du crédit pour personnes handicapées de votre proche. Calculez d’abord son propre impôt pour connaître la partie inutilisée qui pourrait être transférée.");
set('disability-supports-for-work-or-school',"Avez-vous payé un produit ou un service de soutien pour travailler ou étudier?",
  "Oui","Retrouvez le reçu et vérifiez si le produit ou service de soutien figure sur la liste officielle. Gardez les preuves médicales exigées et ne réutilisez pas la même dépense comme frais médicaux.",
  "Non ou je ne sais pas","Vérifiez la liste officielle des produits et services de soutien. Les travaux de recherche subventionnés peuvent aussi être admissibles. Si le produit ou service n’est pas lié à une activité visée, passez cette étape.");
set('quebec-parental-insurance-premiums-on-self-employment-income',"Avez-vous saisi le bénéfice de l’entreprise après déduction des dépenses?",
  "Oui","Inscrivez vos cotisations au Régime québécois d’assurance parentale. Vérifiez comment le logiciel les répartit dans la déclaration.",
  "Pas encore","Réunissez les revenus et dépenses de l’entreprise ainsi que les cotisations au régime d’assurance parentale. Saisissez ces montants avant de vérifier la demande.");
function text(v){return typeof v==='string'?v.trim():'';}
function first(v){return (Array.isArray(v)?v:[v]).map(text).find(Boolean)||'';}
function forAction(slug,record={},picks={},action={}){
 let row=choices[slug];
 if(slug==='quebec-solidarity-tax-credit' && picks?.home!=='rent'){
  if(picks?.home==='own')row=["Avez-vous votre compte de taxes municipales?","Je l’ai","Si le logement vous appartenait le 31 décembre, repérez son numéro matricule au rôle d’évaluation sur le compte de taxes. Inscrivez-le à la section logement du crédit d’impôt pour solidarité.","Il me faut une copie","Demandez à votre municipalité le compte de taxes indiquant le numéro matricule. Conservez-le avec votre adresse au 31 décembre."];
  else row=["Savez-vous où vous habitiez le 31 décembre?","Oui","Utilisez cette adresse pour vérifier le crédit d’impôt pour solidarité du Québec. Si la composante logement ne s’applique pas, vérifiez si vous avez droit à une autre composante.","Je dois vérifier","Retrouvez votre adresse au 31 décembre et notez qui y habitait avec vous. Vérifiez ensuite les composantes du crédit qui s’appliquent sur le formulaire du Québec."];
 }
 let question,yes,ready,no,missing;
 if(row){[question,yes,ready,no,missing]=row;}
 else {
  const steps=(Array.isArray(record?.steps)?record.steps:[record?.steps]).map(text).filter(Boolean);
  const eligibility=first(record?.who_for), keep=first(action?.keep)||first(record?.keep_these), watch=first(record?.watch_out);
  question="Avez-vous vérifié qui peut demander cette mesure?";yes="La mesure semble s’appliquer";no="M’aider à vérifier";
  ready=steps[0]||text(action?.step)||text(record?.how)||"Lisez les instructions officielles avant de transmettre la déclaration ou la demande.";
  if(steps[1] && ready.length<120)ready+=' '+steps[1];
  missing=eligibility?("Commencez ici. "+eligibility):(keep?"Trouvez d’abord ce renseignement. "+keep:"Consultez les règles officielles. Vérifiez l’année, votre lieu de résidence et les conditions du programme.");
  if(watch && missing.length<125)missing+=' '+watch;
 }
 const url=text(record?.source)||text(action?.source);
 return {question,have:{label:yes,text:ready},need:{label:no,text:missing,...(/^https:\/\//.test(url)?{source:url,sourceLabel:"Vérifier les règles officielles"}:{})}};
}
const api=Object.freeze({forAction,forRecord:(record,action,picks)=>forAction(record?.slug||record?.id,record,picks,action)});
root.FinderBranches=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

;
/* A small local filing plan. This module reads supplied data. It never sends or saves answers. */
((root)=>{
 'use strict';
 const RQ='https://www.revenuquebec.ca/en/', CRA='https://www.canada.ca/en/revenue-agency/services/';
 const OFF={
  rentQC:'https://www.revenuquebec.ca/fr/citoyens/credits-dimpot/credit-dimpot-pour-solidarite/composantes-du-credit-dimpot-pour-solidarite/composante-relative-au-logement/',
  slip31:'https://www.revenuquebec.ca/fr/services-en-ligne/formulaires-et-publications/details-courant/rl-31-cs/',
  workQC:RQ+'citizens/income-tax-return/completing-your-income-tax-return/line-by-line-help/201-to-260-net-income/line-201/',
  capQC:RQ+'businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/',
  t4:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-10100-employment-income.html',
  rl1:RQ+'citizens/income-tax-return/completing-your-income-tax-return/line-by-line-help/96-to-164-total-income/line-101/',
  desk:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-22900-other-employment-expenses/work-space-home-expenses/who-claim/detailed-method.html',
  workform:RQ+'online-services/forms-and-publications/current-details/tp-64-3-v/',
  cwb:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-45300-canada-workers-benefit-cwb/who-is-eligible.html',
  ccb:CRA+'child-family-benefits/canada-child-benefit/how-apply.html',
  file:CRA+'tax/individuals/topics/about-your-tax-return/you-have-file-a-return.html'
 };
 const arr=v=>Array.isArray(v)?v:v?[v]:[];
 const branch=(question,have,need,yes="Je l’ai",no="Il me le faut")=>({question,have:{label:yes,text:have},need:{label:no,text:need}});
 // The release embeds the branch catalogue before this module. Node callers load the same file.
 function branchLibrary(){
  if(root.FinderBranches?.forAction)return root.FinderBranches;
  if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){
   try{return require('./finder_branches.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
  }
  return null;
 }
 const first=s=>arr(s).filter(x=>typeof x==='string'&&x.trim())[0]||'';
 const present=as=>Object.entries(as).some(([k,v])=>k!=='region'&&arr(v).some(x=>x&&!['unsure','none','other'].includes(x)));
 function fullBranch(r,p,x){
  if(x.branch)return x.branch;
  const authored=branchLibrary()?.forAction?.(r.slug,r,p,x);
  if(authored?.question&&authored.have?.text&&authored.need?.text)return authored;
  const keep=first(x.keep)||first(r.keep_these), steps=arr(r.steps).filter(Boolean), watch=first(r.watch_out),
        follow=steps[1]||practicalStep(r),
        missing=keep?"Commencez par rassembler ce document : "+keep:practicalStep(r);
  if(r.action_level==='automatic_when_filing')return branch("Avez-vous produit la déclaration utilisée par ce programme?",
   "Consultez votre avis de cotisation ou votre dossier de prestations pour voir si le montant y figure déjà. "+(watch||"Comparez le montant et la période avant de demander une modification."),
   (steps[0]||"Produisez la déclaration utilisée par ce programme.")+' '+missing,"J’ai produit ma déclaration","Pas encore");
  if(r.action_level==='apply_separately')return branch("Avez-vous déjà fait une demande pour ce programme?",
   "Vérifiez l’état de votre demande et les dates de la lettre de décision avant de refaire une demande. "+(watch||"Si votre situation a changé, communiquez avec l’organisme responsable."),
   practicalStep(r)+' '+missing,"Demande déjà présentée","Pas encore");
  if(r.action_level==='open_account')return branch("Avez-vous déjà ce type de compte?",
    (steps.slice(1).join(' ')||"Avant de cotiser, examinez les opérations dans votre compte et les plafonds indiqués dans les règles officielles."),
    (steps[0]||"Demandez au fournisseur comment ouvrir un compte.")+" Avant de cotiser, vérifiez qui peut ouvrir le compte.","J’en ai un","Pas encore");
  return branch("Avez-vous les pièces nécessaires pour vérifier cette demande?",follow,missing+" S’il manque un renseignement, consultez les instructions officielles.","J’ai les documents","Il me faut les documents");
 }
 // Examples and maxima use the same published scope and province as directory cards.
 // Never invent a percentage, add entries together, or turn a limit into cash.
 // A matched illustration belongs to the answers that selected it. Never substitute
 // the catalogue's sample person for the visitor's household in a filing plan.
 function conflictingHousehold(text,p){
  const partner=arr(p.household).includes('partner'),kids=arr(p.household).includes('kids')||arr(p.events).includes('baby'),alone=arr(p.household).includes('alone');
  return !!text&&((partner&&/\b(single (?:parent|adult|tenant|renter|person)|single (?:with|without)|was single|lives? alone|lived alone|living alone|no (?:partner|spouse))\b/i.test(text))||
   (kids&&/\b(no children|without (?:any )?(?:children|dependants)|childless)\b/i.test(text))||
   (alone&&/\b(married|as a couple|with (?:her|his|their) spouse)\b/i.test(text)));
 }
 function profileAmount(m,p){
  const parts=[m.value,conflictingHousehold(m.example,p)?'':m.example,m.incomeNote].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());
  return parts.reduce((out,part)=>out.includes(part)?out:(out?out+' ':'')+part,'');
 }
 // Generic catalogue examples qualify the standard rate for people anywhere.
 // With a province selected, show only the qualification that fits that reader.
 function regionalDisplay(text,region){
  if(!text||region==='Quebec')return text||'';
  const known=!!region&&!['unsure','Federal'].includes(region),standard=known?'':"Ce calcul utilise le taux fédéral ordinaire. ";
  const value=text.replace(/(?:The|Your) federal savings? (?:is|are) smaller in Qu[eé]bec\.\s*/gi,standard)
   .replace(/,?\s+before (?:any )?Qu[eé]bec(?:[’']s)? (?:federal tax )?adjustment(?=[.,;]|$)/gi,known?'':" au taux fédéral ordinaire");
  return (/\bfederal tax\b/i.test(value)?value.replace(/,?\s+outside Qu[eé]bec(?=[.,;]| if you owe)/gi,known?'':" au taux fédéral ordinaire"):value)
   .replace(/\s+([.,;])/g,'$1').replace(/ {2,}/g,' ').trim();
 }
 function answerValue(m,p,x){
  const r=m.r,id=r.slug,selected=p.region,local=root.DIRECTORY_LEDGER?.[id];
  if(x.generalOnly)return x.value;
  if(Number.isFinite(m.rank)&&m.value)return profileAmount(m,p);
  if(id==='quebec-solidarity-tax-credit')return x.value||m.value;
  const mismatch=conflictingHousehold(r.example?.story,p);
  if(mismatch&&id==='ontario-energy-and-property-tax-credit')return "Votre versement pour le logement en Ontario dépend du loyer, de votre âge et des revenus déclarés pour 2025. Inscrivez le loyer admissible sur le formulaire ON-BEN pour le vérifier.";
  if(mismatch&&id==='ontario-childcare-access-and-relief-from-expenses-credit')return "Le montant ontarien pour la garde d’enfants dépend des frais admissibles et des revenus inscrits sur les déclarations des adultes. Saisissez les reçus dans votre logiciel pour le vérifier.";
  if(id==='canada-employment-amount'&&selected==='Quebec'&&x.value)return x.value; // The pay-slip step covers two returns.
  if(id==='canada-workers-benefit'&&['Quebec','Alberta','Nunavut'].includes(selected))return (selected==='Quebec'?'Quebec':selected)+" utilise son propre calcul de l’allocation pour les travailleurs. Entrez votre revenu de travail et, s’il y a lieu, celui de votre conjoint ou conjointe dans le logiciel pour voir le montant.";
  if(id==='canada-workers-benefit'&&/range you picked/.test(m.value||''))return m.value;
  const v=(local?.geo?.[selected]||local?.current),prefix=v?.period?v.period+' · ':'';
  if(v?.figure && v.qualifier && v.unit && v.detail && !conflictingHousehold(v.unit+' '+v.detail,p)){
   let text=prefix+v.qualifier+' '+v.figure+' '+v.unit+'. '+v.detail;
   return text;
  }
  if(!mismatch && v?.mode==='variable'&&r.example?.story&&/\$[\d,]+/.test(r.example.result||'')
      && (!selected||selected===r.example.province) && (!/\bdepends|varies/i.test(r.example.result)||/\$/.test(r.example.story))){
   return prefix+"Exemple. "+r.example.story;
  }
  return x.value||m.value||r.worth_display||v?.detail||'';
 }
 function practicalStep(r){return first(r.steps)||r.how||r.action_display||"Rassemblez le feuillet fiscal ou le reçu pertinent.";}
 const effortGroup={automatic_when_filing:'automatic',enter_on_return:'return',business_expense:'return',apply_separately:'separate',open_account:'separate',after_approval:'separate',arrange_with_provider:'separate',check_registration:'review',check_bill:'review'};
 const effortLabels={automatic_when_filing:"Généralement automatique après la déclaration",enter_on_return:"Une demande dans votre déclaration",apply_separately:"Demande distincte",open_account:"Faire la démarche auprès du fournisseur du compte",business_expense:"Conserver les pièces et inscrire une dépense d’entreprise",after_approval:"Faire la demande une fois, puis continuer de produire une déclaration",check_registration:"Vérifier si vous devez vous inscrire",arrange_with_provider:"Faire la démarche auprès du fournisseur du régime",check_bill:"Vérifier votre compte d’impôts fonciers"};
 function buildPlan(matches,p={}){
  const M=new Map(arr(matches).filter(m=>m?.r?.slug).map(m=>[m.r.slug,m]));
  const plans=[];const has=(k,v)=>arr(p[k]).includes(v), qc=p.region==='Quebec', rent=p.home==='rent', job=has('work','employee');
  const add=(rank,slug,details)=>{
   const m=M.get(slug);
   if(!m||plans.some(x=>x.slug===slug))return;
   const r=m.r, value=details.value ?? r.worth_by_province?.[p.region] ?? ((qc&&r.worth_quebec)||m.value||r.worth_display||'');
   plans.push({rank,id:slug,slug,source:r.source,sourceLabel:"Règles officielles",keep:r.keep_these||[],value,stage:"Au moment de produire votre déclaration",...details});
  };
  if(qc&&rent){
   add(p.income==='over150'?29:2,'quebec-solidarity-tax-credit',{
    title:"Obtenir votre relevé de loyer du Québec",stage:"Après la fin de l’année",
    why:p.income==='over150'?"Au revenu choisi, vous avez peu de chances de recevoir ce versement. Essayez l’estimateur de Revenu Québec avant de chercher un relevé.":"Vous pourriez recevoir un montant du Québec si vous ou votre partenaire étiez locataire le 31 décembre.",
    step:"Votre propriétaire a jusqu’au 1ᵉʳ mars 2027 pour vous envoyer le relevé 31 du logement que vous louiez le 31 décembre 2026. Rien reçu à la mi-mars? Demandez-lui votre copie.",
    value:"Votre loyer ne suffit pas à établir le montant. Le calcul tient compte de votre revenu, du revenu de votre partenaire s’il y a lieu et des personnes avec qui vous habitiez.",
    keep:["Votre relevé 31","Bail et adresse au 31 décembre"],
    source:OFF.rentQC,sourceLabel:"Revenu Québec · Conditions relatives au logement",
    more:"Certains logements sont exclus, notamment les habitations à loyer modique (HLM). Vous pourriez quand même recevoir une autre composante du crédit d’impôt pour solidarité.",
    branch:branch("Avez-vous votre relevé 31 de 2026?",
     "Cherchez le « crédit d’impôt pour solidarité » à l’annexe D de votre déclaration du Québec. Saisissez le numéro de logement de la case A et le nombre de locataires de la case B.",
     "Indiquez à votre propriétaire l’adresse et le numéro d’appartement où vous habitiez le 31 décembre. Si vous n’arrivez pas à obtenir le relevé, communiquez avec Revenu Québec.","J’ai mon relevé","Je n’ai pas mon relevé"),
    sources:[{label:"Estimer le versement sur le site de Revenu Québec (vérifiez les dates)",url:'https://www.revenuquebec.ca/fr/services-en-ligne/outils/outil-destimation-des-versements-du-credit-dimpot-pour-solidarite/'},{label:"Quels locataires reçoivent un relevé 31?",url:OFF.slip31}],
    deadline:{label:"1ᵉʳ mars 2027 · Date limite de transmission du relevé par le propriétaire",url:'https://www.revenuquebec.ca/fr/entreprises/releves-et-sommaires/transmission-de-releves-et-de-sommaires/delai-de-transmission/'}
   });
  }
  if(qc&&rent){const slip=plans.find(x=>x.slug==='quebec-solidarity-tax-credit');if(slip)Object.assign(slip.branch.need,{source:'https://www.revenuquebec.ca/fr/nous-joindre/credits-dimpot-releve-31-et-allocation-logement/',sourceLabel:"Joindre Revenu Québec si le relevé 31 manque"});}
  if(qc && (rent||p.home==='own'))add(25,'quebec-shelter-allowance',{
   title:"Programme Allocation-logement",why:M.get('quebec-shelter-allowance')?.why,
   step:"Prenez votre revenu familial de 2025 et vos frais de logement pour vérifier si vous avez droit à l’allocation. Si oui, faites la demande dans Mon dossier de Revenu Québec au plus tard le 30 septembre 2027.",
   source:'https://www.revenuquebec.ca/fr/citoyens/votre-situation/faible-revenu/programme-allocation-logement/admissibilite-programme-allocation-logement/',sourceLabel:"Vérifier si j’ai droit à l’allocation-logement",
   sources:[{label:"Demander l’allocation-logement",url:'https://www.revenuquebec.ca/fr/citoyens/votre-situation/faible-revenu/programme-allocation-logement/comment-demander-lallocation-logement/'}],
   ...(rent?{branch:branch("Avez-vous votre bail ou votre avis de renouvellement?",
    "Remplissez les parties 1 et 2 de la Déclaration de loyer (LEZ-14). Joignez une copie de votre bail ou de votre avis de renouvellement.",
    "Remplissez les parties 1 et 2 de la Déclaration de loyer (LEZ-14). Demandez ensuite à la personne à qui vous payez le loyer de remplir et de signer la partie 3.",
    "Je l’ai","Je n’ai pas de copie")}:{})
  });
  if(qc && p.home==='own')add(p.income==='over150'?29:4,'quebec-solidarity-tax-credit',{
   title:"Trouver le numéro sur votre compte de taxes municipales au Québec",stage:"À rassembler d’abord",
   why:"Si vous étiez propriétaire de votre logement, vous pourriez avoir droit à la composante logement du crédit d’impôt pour solidarité. Le revenu et la composition du ménage comptent aussi.",
   step:"Vérifiez où vous ou votre partenaire habitiez le 31 décembre de l’année de référence. À l’annexe D, inscrivez le numéro matricule ou la désignation cadastrale du compte de taxes municipales.",
   value:"Le versement dépend des composantes auxquelles vous avez droit et du revenu retenu par le Québec pour vous et, s’il y a lieu, votre partenaire.",
   keep:["Compte de taxes municipales de l’habitation","Déclaration du Québec et avis de versement pour l’année visée"],
   source:OFF.rentQC,sourceLabel:"Revenu Québec · Règles pour les propriétaires",
   branch:branch("Avez-vous le compte de taxes municipales?","Cherchez le « numéro matricule » ou la « désignation cadastrale ». Entrez ce numéro dans votre logiciel d’impôt du Québec et conservez le compte avec vos pièces.",
    "Demandez une copie du compte d’impôts fonciers à votre municipalité. Utilisez le compte correspondant au logement et à la date du 31 décembre précisés dans les instructions officielles.","J’ai le compte","Il me faut une copie")});
  if(qc && !['rent','own'].includes(p.home))add(26,'quebec-solidarity-tax-credit',{
   title:"Vérifier la composante relative à la TVQ du crédit d’impôt pour solidarité",stage:"Au moment de produire votre déclaration",
   why:"Vous pourriez avoir droit à la composante relative à la taxe de vente même sans être locataire ni propriétaire. Le revenu et la composition du ménage comptent.",
   step:"Cherchez le crédit d’impôt pour solidarité dans votre logiciel du Québec. Vérifiez les conditions d’âge, de résidence et de revenu. Au besoin, inscrivez les renseignements sur votre ménage à l’annexe D.",
   value:"Vérifiez la période sur votre avis de Revenu Québec. Votre tranche de revenu ne suffit pas à déterminer le versement.",
   keep:["Votre déclaration du Québec et votre avis de versement","Revenu de votre partenaire, s’il y a lieu"],
   source:'https://www.revenuquebec.ca/fr/citoyens/credits-dimpot/credit-dimpot-pour-solidarite/',sourceLabel:"Revenu Québec · Crédit d’impôt pour solidarité",
   branch:branch("Avez-vous reçu un avis sur le crédit d’impôt pour solidarité?","Vérifiez les dates et les composantes du crédit sur l’avis. En cas d’erreur, suivez les instructions de Revenu Québec pour la faire corriger.",
    "Vérifiez le crédit dans votre déclaration du Québec et votre inscription au dépôt direct. Consultez l’avis à sa réception.","J’ai un avis","Aucun avis reçu pour l’instant")});
  if(job){
   add(qc?5:18,'canada-employment-amount',qc?{
    title:"Saisir les feuillets fiscaux de votre emploi",stage:"À la réception de vos feuillets",
    why:"Un même emploi peut réduire vos impôts au fédéral et au Québec. Le logiciel vérifie les deux mesures lorsque vous saisissez les feuillets.",
    step:"Saisissez le T4 de chaque emploi. Si vous avez un relevé 1 pour le même emploi, inscrivez-le dans la section Québec. N’additionnez pas le salaire des deux feuillets.",
    value:"Le Québec peut exclure jusqu’à 1 450 $ de votre revenu de travail. Si vous utilisez la pleine déduction et que votre taux d’impôt québécois est de 14 %, vous économisez environ 203 $.",
    keep:["T4 de chaque employeur","Relevé 1 correspondant, s’il y a lieu","Reçu de cotisations syndicales si les cotisations ne figurent pas sur le feuillet"],
    source:OFF.workQC,sourceLabel:"Revenu Québec · Déduction pour travailleur",
    more:"Le Québec utilise 6 % du revenu de travail admissible, jusqu’au plafond. Cherchez la « déduction pour travailleur » à la ligne 201. Le « montant canadien pour emploi » relève du fédéral. Si votre employeur vous obligeait à payer pour travailler de la maison, vérifiez les règles du bureau à domicile et demandez-lui les formulaires T2200 et TP-64.3. Soustrayez les frais remboursés par l’employeur.",
    branch:branch("Avez-vous les feuillets fiscaux de votre emploi?",
     "Saisissez ou importez les feuillets puis comparez les montants aux originaux. Vérifiez la « déduction pour travailleur » au Québec et le « montant canadien pour emploi » au fédéral.",
     "Demandez une copie à votre employeur. Votre T4 peut aussi se trouver dans Mon dossier de l’ARC, et votre relevé 1 dans Mon dossier de Revenu Québec. Déclarez votre salaire même si le feuillet arrive en retard.",
     "J’ai mes feuillets","Il me manque un feuillet"),
    sources:[{label:"Maximum pour 2026",url:OFF.capQC},{label:"T4 dans la déclaration fédérale",url:OFF.t4},{label:"Relevé 1 dans la déclaration du Québec",url:OFF.rl1},{label:"Conditions de l’ARC pour les frais de bureau à domicile",url:OFF.desk},{label:"Attestation des dépenses d’emploi du Québec",url:OFF.workform}]
   }:{
    title:"Saisir le T4 de chaque emploi",stage:"À la réception de vos feuillets",why:"Un emploi salarié peut vous donner droit à une réduction d’impôt fédéral.",
    step:"Saisissez ou importez tous vos T4. Comparez le salaire et les retenues d’impôt à votre copie. Vérifiez le montant canadien pour emploi dans votre déclaration.",
    value:"Jusqu’à environ 210 $ d’impôt fédéral en moins en 2026 au taux ordinaire si vous pouvez utiliser tout le crédit.",
    keep:["T4 de chaque emploi","Reçu de cotisations syndicales si les cotisations ne figurent pas sur le feuillet"],
    branch:branch("Avez-vous votre T4?","Saisissez-le dans le logiciel. S’il a été importé, comparez-le à l’original avant d’ajouter un feuillet manquant.","Demandez votre T4 au service de la paie ou consultez Mon dossier de l’ARC. Déclarez vos revenus d’emploi même si un feuillet arrive en retard."),
    source:OFF.t4,sourceLabel:"Instructions de l’ARC sur les feuillets d’emploi"
   });
  }
  if(rent && !qc){
   const rentMap={
    'British Columbia':['b-c-renters-tax-credit',"Compter les mois où vous avez loué en Colombie-Britannique","Dressez la liste des adresses, du loyer payé et des mois passés dans chaque logement. Vérifiez le crédit d’impôt de la Colombie-Britannique pour les locataires dans votre logiciel.","En Colombie-Britannique, il faut généralement avoir loué un logement admissible pendant au moins six périodes d’un mois. Le lieu de résidence au 31 décembre, l’âge, la présence d’un partenaire ou d’un enfant et le revenu comptent aussi."],
    Manitoba:['manitoba-renters-affordability-tax-credit',"Compter les mois où vous avez loué au Manitoba","Notez les mois où vous avez loué votre résidence principale au Manitoba. Vérifiez le crédit d’impôt pour l’abordabilité destiné aux locataires dans la section Manitoba de votre déclaration.","Le montant dépend du nombre de mois admissibles. Si vous partagiez un logement ou receviez une aide au loyer, vérifiez les règles."],
    Ontario:['ontario-energy-and-property-tax-credit',"Rassembler vos reçus de loyer de l’Ontario","Trouvez le formulaire ON-BEN dans la section des prestations de l’Ontario. Inscrivez le loyer admissible de votre résidence principale.","L’Ontario tient compte du type de logement loué, des personnes qui y habitaient et de votre revenu."]
   }, hit=rentMap[p.region];
   if(hit)add(4,hit[0],{title:hit[1],step:hit[2],why:hit[3],keep:["Bail et coordonnées du propriétaire","Adresses, reçus de loyer et mois de résidence"],value:p.region==='Ontario'?"Vous pourriez recevoir un versement. Il dépend de vos frais de logement, de votre revenu et, s’il y a lieu, du revenu de votre partenaire.":undefined,
    branch:branch("Avez-vous vos documents de location?","Dans la section provinciale du logiciel, inscrivez le montant payé et les dates d’occupation. Conservez vos pièces au cas où on vous les demanderait.","Demandez un relevé de loyer au propriétaire. Comparez-le à votre bail, aux paiements et aux dates de déménagement avant d’inscrire un montant.")});
  }
  if(has('events','baby')||has('household','kids')){
   const provincial={
    Quebec:{
     step:"L’Allocation famille du Québec est distincte de la prestation fédérale. Une déclaration de naissance au Québec inscrit l’enfant auprès de Retraite Québec. En cas d’adoption, d’arrivée au Québec ou de naissance hors Québec, faites une demande à Retraite Québec.",
     more:"Pour toute l’année 2026, le Québec prévoit de 1 221 $ à 3 068 $ par enfant admissible de moins de 18 ans, avant les suppléments. Le revenu et la garde déterminent le montant. En garde partagée, chaque parent déclare sa propre situation. Évitez de compter deux fois le plein montant.",
     sources:[{label:"Retraite Québec · Conditions d’admissibilité et inscription",url:'https://www.retraitequebec.gouv.qc.ca/en/programs/family-allowance-measure/family-allowance-payment/eligibility'},{label:"Retraite Québec · Demande d’Allocation famille",url:'https://www.retraitequebec.gouv.qc.ca/en/online-services-tools/application-family-allowance'},{label:"Retraite Québec · Montants de l’Allocation famille selon l’année",url:'https://www.retraitequebec.gouv.qc.ca/en/benefits-amounts-key-data'}]},
    'Newfoundland and Labrador':{
     step:"Vérifiez aussi sur votre avis de prestations de l’ARC si vous recevez la prestation pour enfants de Terre-Neuve-et-Labrador. Lorsque vous demandez l’allocation fédérale pour enfants, l’ARC vérifie la prestation provinciale. Aucune autre demande n’est nécessaire.",
     more:"De juillet 2026 à juin 2027, la province peut verser jusqu’à 157,33 $ par mois pour une famille ayant un enfant admissible de moins de 18 ans. L’ARC utilise le revenu déclaré pour 2025 et inclut ce montant dans le même versement mensuel.",
     sources:[{label:"ARC · Prestation pour enfants de Terre-Neuve-et-Labrador",url:CRA+'child-family-benefits/provincial-territorial-programs/province-newfoundland-labrador.html'}]},
    'Nova Scotia':{
     step:"Vérifiez aussi sur votre avis de prestations de l’ARC si vous recevez la prestation pour enfants de la Nouvelle-Écosse. Lorsque vous demandez l’allocation fédérale pour enfants, l’ARC vérifie la prestation provinciale. Aucune autre demande n’est nécessaire.",
     more:"De juillet 2026 à juin 2027, la Nouvelle-Écosse peut verser jusqu’à 127,08 $ par mois par enfant admissible de moins de 18 ans. L’ARC utilise le revenu déclaré pour 2025 et regroupe les deux prestations en un versement mensuel.",
     sources:[{label:"ARC · Prestation pour enfants de la Nouvelle-Écosse",url:CRA+'child-family-benefits/provincial-territorial-programs/province-nova-scotia.html'}]}
   }[p.region];
   add(-1,'canada-child-benefit',{
    title:has('events','baby')?"Vérifier la demande d’allocation canadienne pour enfants pour votre bébé":"Vérifier votre avis de prestations pour enfants",stage:"Vérifier maintenant",why:"Vous pourriez recevoir un versement chaque mois. À la naissance d’un enfant, il faut s’inscrire à la prestation fédérale en plus de produire sa déclaration.",
    step:"Si votre enfant est déjà inscrit, vérifiez votre avis de prestations de l’ARC. Sinon, la personne qui en prend principalement soin peut faire une demande à l’ARC."+(provincial?' '+provincial.step:''),
    value:"Le montant dépend de l’âge de l’enfant, des modalités de garde et du revenu déclaré antérieurement par vous et, s’il y a lieu, votre partenaire.",
    ...(provincial?{more:provincial.more,sources:provincial.sources}:{}),
    keep:["Déclaration de naissance de l’enfant ou preuve de naissance","Avis de l’ARC sur les prestations pour enfants, si vous en avez un"],source:OFF.ccb,sourceLabel:"Demande d’allocation canadienne pour enfants de l’ARC",
    branch:branch("L’enfant était-il déjà inscrit aux prestations fédérales?","Consultez votre premier avis ou le plus récent. Si la garde ou votre état civil a changé, avisez l’ARC sans refaire la demande fédérale.","Vérifiez si vous avez consenti à la demande lors de la déclaration de naissance. Sinon, présentez-la dans Mon dossier de l’ARC ou à l’aide du formulaire papier.","Inscription déjà faite","Non ou je ne sais pas")});
  }
  if(has('events','medical'))add(6,'medical-expense-tax-credit',{
   title:"Additionner les frais médicaux payés de votre poche",stage:"À rassembler d’abord",why:"Certaines dépenses seulement sont admissibles. Les relevés d’assurance indiquent la part que vous avez payée vous-même.",
   step:"Choisissez une période de 12 mois se terminant en 2026. Additionnez la part non remboursée des frais admissibles payés pour vous, votre partenaire et vos enfants de moins de 18 ans. Saisissez le total dans le logiciel.",
   keep:["Reçus et preuves de paiement","Relevés d’assurance","Ordonnances, si elles sont exigées"],
   more:qc?"Vérifiez les deux déclarations. Pour établir les frais admissibles, le Québec additionne votre revenu et, s’il y a lieu, celui de votre partenaire.":"Si l’un ou l’autre des partenaires peut demander le montant, comparez les deux déclarations. Le partenaire ayant le revenu le moins élevé peut économiser davantage s’il a assez d’impôt à payer.",
   branch:branch("Avez-vous les reçus et les totaux remboursés par l’assurance?","Pour chaque facture admissible, soustrayez les remboursements de l’assureur. Votre logiciel calcule la part qui compte.","Demandez un relevé des remboursements à l’assureur et des copies des reçus au fournisseur. N’incluez ni devis ni facture déjà utilisée dans une demande.")});
  if(has('events','buy'))add(7,'home-buyers-amount',{title:"Retrouver les documents de la transaction immobilière",why:"L’achat d’une première propriété peut réduire votre impôt fédéral. Si vous achetez à deux, vous partagez le même plafond.",
   step:"Vérifiez les règles sur les propriétés que vous avez déjà possédées et votre date prévue d’emménagement. Cherchez « montant pour l’achat d’une habitation » dans votre logiciel. Si vous avez acheté à deux, convenez du partage.",
   keep:["État des ajustements à l’achat","Contrat d’achat et date de prise de possession"],more:"Les critères de premier acheteur pour ouvrir un CELIAPP diffèrent de ceux d’un retrait pour acheter une propriété."});
  if(has('events','tuition')||has('work','student'))add(8,'federal-tuition-amount',{title:"Obtenir votre feuillet de frais de scolarité auprès de votre établissement",stage:"À rassembler d’abord",
   why:"Le T2202 de votre établissement indique quels frais de scolarité au Canada peuvent être inscrits dans le logiciel.",step:"Téléchargez le T2202 dans votre portail étudiant et saisissez-le dans la section des frais de scolarité. Consultez votre dernier avis de cotisation de l’ARC pour connaître vos frais inutilisés.",
   keep:["T2202 ou certificat approprié de l’établissement étranger","Dernier avis de cotisation"],
   branch:branch("Avez-vous votre feuillet de frais de scolarité?","Inscrivez les frais et les mois d’études indiqués sur le feuillet de votre établissement. La facture peut comprendre des frais non admissibles.","Consultez votre portail étudiant ou communiquez avec le registrariat. Certains établissements étrangers admissibles délivrent un autre certificat.")});
  if(has('events','gift'))add(9,'charitable-donations-and-gifts',{title:"Retrouver vos reçus officiels de dons",why:"Un don à un organisme de bienfaisance enregistré peut réduire votre impôt si vous avez son reçu officiel.",
   step:"Dans la section des dons, inscrivez le « montant admissible » de chaque reçu. Vérifiez qu’aucun des partenaires ne l’a déjà demandé.",keep:["Reçu officiel de don indiquant le montant admissible"]});
  if(has('events','move'))add(10,'moving-expenses-for-work-or-study',{title:"Vérifier la distance avant d’additionner les frais de déménagement",why:"Votre nouveau domicile doit généralement vous rapprocher d’au moins 40 km de votre nouveau lieu de travail, d’affaires ou d’études. Les études à temps plein comportent des règles particulières.",
   step:"Comparez le plus court trajet normal ouvert au public entre chacun des logements et le nouveau lieu de travail ou d’études. Si le déménagement est admissible, additionnez les reçus et soustrayez les remboursements.",
   keep:["Les deux adresses et le calcul de la distance","Reçus de déménagement","Relevé des dépenses remboursées par l’employeur"]});
  if(p.disability==='yes')add(12,'disability-tax-credit',{title:"Vérifier l’approbation de votre crédit pour personnes handicapées",why:"L’ARC évalue les effets du problème de santé dans la vie quotidienne. Le diagnostic seul ne suffit pas. L’ARC doit approuver la demande.",
   step:"Dans Mon dossier de l’ARC, vérifiez si votre admissibilité est confirmée pour 2026. Si vous devez présenter une demande, demandez à un professionnel de la santé autorisé à signer le formulaire de remplir sa partie.",
   keep:["Confirmation d’admissibilité de l’ARC et années visées","Demande et partie signée par votre professionnel de la santé"],stage:"Vérifier maintenant",
   branch:branch("L’ARC a-t-elle déjà confirmé l’admissibilité?","Vérifiez les années visées et qui peut demander le montant. Si l’approbation couvre une année antérieure, vérifiez si l’ARC a déjà modifié la déclaration correspondante.","Vérifiez d’abord les conditions. Si elles s’appliquent, remplissez votre partie de la demande de crédit d’impôt pour personnes handicapées. Faites remplir l’autre partie par un professionnel de la santé autorisé à attester les effets de votre problème de santé.","Demande déjà approuvée","Non ou je ne sais pas")});
  if(has('work','business')||has('events','start'))add(14,'business-accounting-and-legal-fees',{title:"Séparer vos reçus d’entreprise de vos dépenses personnelles",stage:"À rassembler d’abord",
   why:"Inscrivez les recettes et les dépenses de votre entreprise dans votre déclaration. Les reçus permettent de justifier les dépenses engagées pour gagner ce revenu.",
   step:"Dressez la liste des frais et de la part professionnelle de chacun. Dans la section entreprise de la déclaration, inscrivez les frais admissibles de tenue de livres ou de préparation des déclarations.",
   keep:["Factures et preuves de paiement","Documents de l’entreprise","Répartition des dépenses partagées"],value:"Une dépense d’entreprise admissible réduit votre bénéfice imposable. L’économie dépend de votre taux d’imposition."});
  if(job||has('work','business'))add(20,'canada-workers-benefit',{
   title:"Vérifier l’allocation pour les travailleurs dans votre logiciel",why:"Vous avez travaillé cette année. Si votre revenu de travail était modeste, vous pourriez recevoir un montant même sans impôt à payer.",
   step:"Inscrivez vos feuillets d’emploi ou vos revenus d’entreprise. Si vous avez un partenaire, ajoutez son revenu. Si l’ARC a déjà versé des avances, saisissez aussi le feuillet RC210.",
   value:qc?"Le Québec a ses propres règles. Votre logiciel pourra calculer le versement lorsque vous aurez inscrit les montants exacts.":"Vous pourriez recevoir un montant même sans impôt à payer. Votre logiciel peut le calculer après la saisie de votre revenu et, s’il y a lieu, du revenu de votre partenaire.",
   keep:["Feuillets d’emploi ou revenu d’entreprise","Revenu inscrit sur la déclaration de votre partenaire, s’il y a lieu","Feuillet RC210 si l’ARC a versé des avances sur l’allocation"],
   more:"Si vous avez étudié à temps plein pendant plus de 13 semaines, il faut généralement avoir un enfant admissible à la fin de l’année. Votre âge et votre lieu de résidence comptent aussi.",
   source:OFF.cwb,sourceLabel:"Admissibilité à l’allocation canadienne pour les travailleurs selon l’ARC"});
  if(has('work','pension'))add(15,'pension-income-amount',{title:"Saisir vos feuillets de pension",step:"Saisissez d’abord les feuillets de pension. Laissez le logiciel vérifier le montant pour revenu de pension. Si vous êtes en couple, voyez si le fractionnement est avantageux.",why:"Le type de pension compte. Les prestations du RPC, du RRQ et de la SV ne suffisent pas, à elles seules, pour demander le montant pour revenu de pension.",keep:["T4A, T4RIF ou autres feuillets de pension","Relevés du Québec, s’il y a lieu"]});
  if(has('saving','retirement'))add(24,'rrsp-contribution-deduction',{title:"Vérifier combien vous pouvez cotiser à votre REER",stage:"Avant de cotiser",why:"Il y a un plafond aux cotisations et un autre au montant que vous pouvez déduire.",
   step:"Sur votre dernier avis de cotisation de l’ARC, cherchez les « droits de cotisation disponibles ». Tenez compte des cotisations depuis cet avis. En préparant votre déclaration, saisissez vos reçus et vérifiez le « maximum déductible au titre des REER » indiqué sur l’avis.",keep:["Dernier avis de l’ARC","Reçus de cotisation au REER pour les périodes visées"],value:"Déduire une cotisation de 1 000 $ à un taux de 30 % vous fait économiser environ 300 $. Les 1 000 $ restent dans le compte.",
   more:"Si vous avez 71 ans en 2026, votre dernière journée pour cotiser à votre propre REER est le 31 décembre 2026. Le REER d’un partenaire plus jeune obéit à d’autres règles.",
   deadline:{label:"1ᵉʳ mars 2027 · Date limite habituelle de cotisation au REER pour 2026",url:CRA+'tax/individuals/topics/rrsps-related-plans/important-dates-rrsp-rrif-rdsp.html'}});
  if(has('saving','home')&&!has('events','buy'))add(23,'first-home-savings-account-fhsa',{title:"Vérifier si le CELIAPP convient à votre projet d’achat",stage:"Avant de cotiser",why:"Vos cotisations à un CELIAPP peuvent réduire votre impôt. Vous pouvez retirer l’argent en franchise d’impôt pour l’achat d’une habitation admissible.",
   step:"Vérifiez qui peut ouvrir le compte. Si vous en avez déjà un, vérifiez combien vous pouvez encore y cotiser cette année.",keep:["Date d’ouverture et relevés du CELIAPP","Relevé des cotisations et des transferts provenant d’un REER"],value:"Déduire une cotisation de 2 000 $ à un taux de 30 % vous fait économiser environ 600 $. Un transfert provenant d’un REER ne procure pas cette économie."});
  if(p.care==='yes'){
   const id=[...M.keys()].find(k=>/caregiver-amount|quebec-tax-credit-for-caregivers|manitoba-primary-caregiver/.test(k));
   if(id)add(16,id,{title:"Réunir les renseignements sur l’aide fournie et le revenu",why:"Les crédits pour les aidants dépendent de la personne que vous soutenez, de son revenu et de ses besoins.",
    step:"Vérifiez les règles selon votre lien avec le proche et vos conditions d’habitation. Indiquez les renseignements sur le proche et son revenu. Si une autre personne l’aide aussi, vérifiez comment répartir les demandes.",keep:["Revenu inscrit sur la déclaration du proche","Dates et précisions sur le soutien offert","Attestation médicale, si elle est exigée"]});
  }
  // Real-life changes point to their own guides, never to invented benefits.
  const guide=(rank,id,href,details)=>plans.push({id:'guide:'+id,slug:null,kind:'guide',href,rank,stage:"Vérifier maintenant",value:'',...details});
  if(has('events','job'))guide(0,'lost-my-job','/fr/guides/changements-de-vie/perte-d-emploi/',{
   title:"Vérifier si vous devriez demander des prestations d’assurance-emploi",why:"Vous avez indiqué avoir perdu un emploi. Attendre avant de faire la demande peut vous faire perdre des prestations.",
   step:"Consultez le guide de l’assurance-emploi de Service Canada pour voir si vous pouvez présenter une demande dès maintenant. Vous pouvez commencer avant de recevoir votre relevé d’emploi.",
   source:'https://www.canada.ca/en/services/benefits/ei/ei-regular-benefit.html',sourceLabel:"Guide de l’assurance-emploi de Service Canada",
   keep:["Relevé d’emploi, dernière paie et, s’il y a lieu, document sur l’indemnité de départ","Feuillets T4 et T4E, s’il y a lieu"],
   branch:branch("Avez-vous déjà demandé des prestations d’assurance-emploi?","Suivez votre demande auprès de Service Canada. Conservez la décision, le relevé des versements et les feuillets fiscaux pour votre déclaration.","Consultez d’abord les critères de Service Canada. Si vous semblez admissible, faites rapidement la demande même sans avoir reçu votre relevé d’emploi.","J’ai fait une demande","Pas encore")});
  if(has('events','separated'))guide(0.5,'separated-or-widowed','/fr/guides/changements-de-vie/separation-ou-deces/',{
   title:"Vérifier les renseignements à déclarer au sujet de votre partenaire",why:"Vous avez choisi une séparation ou le décès d’un partenaire. Les étapes et les délais ne sont pas les mêmes.",
   step:"Choisissez votre situation pour trouver la première démarche. Conservez la date et les avis sur les prestations ou la garde des enfants.",
   source:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-address-information/marital-status.html',
   sourceLabel:"Guide de l’ARC sur le changement d’état civil",keep:["Dates du changement et avis de prestations","Documents de garde, de pension alimentaire ou de succession, s’il y a lieu"],
   branch:branch("Quel changement voulez-vous inclure dans ce plan?","Après la rupture, signalez la séparation une fois que vous avez vécu séparément pendant 90 jours. La date d’effet est le premier jour de la séparation. Vivre séparément uniquement pour le travail ne suffit pas.",
    "Signalez le décès à l’ARC et vérifiez les prestations qui doivent changer ou cesser. Le représentant légal de la succession s’occupe de la déclaration finale.","Nous nous sommes séparés","Mon partenaire est décédé")});
  if(has('events','separated_divorced'))guide(0.5,'report-separation','/fr/guides/changements-de-vie/separation-ou-deces/',{
   title:"Informer l’ARC de la fin de votre union",why:"Une séparation ou un divorce peut modifier vos prestations pour enfants et d’autres versements.",
   step:"Après une rupture, signalez la séparation après 90 jours de vie séparée, en indiquant le premier jour de la séparation. En cas de divorce, mettez votre état civil à jour avant la fin du mois suivant.",
   source:CRA+'child-family-benefits/update-your-marital-status-canada-revenue-agency.html',sourceLabel:"Instructions de l’ARC pour changer votre état civil",keep:["Date du début de la séparation","Entente de garde et avis de prestations, s’il y a lieu"],
   branch:branch("Avez-vous mis à jour votre état civil auprès de l’ARC?","Vérifiez la date de confirmation et relisez les avis de prestations modifiés. Avisez aussi l’ARC si les modalités de garde d’un enfant ont changé.","Mettez à jour la section sur l’état civil de votre dossier de l’ARC au moment prévu. Habiter séparément uniquement pour le travail ne constitue pas une séparation.","Mise à jour déjà faite","Pas encore")});
  if(has('events','widowed'))guide(0.5,'report-widowhood','/fr/guides/changements-de-vie/separation-ou-deces/',{
   title:"Signaler le décès de votre conjoint ou conjointe",why:"Vos prestations ou celles de vos enfants pourraient changer à la suite du décès.",
   step:"Assurez-vous que l’ARC connaît la date du décès. Mettez votre état civil à jour avant la fin du mois suivant le décès.",
   source:CRA+'tax/individuals/life-events/doing-taxes-someone-died/notify-death-date.html',sourceLabel:"Instructions de l’ARC pour signaler un décès",keep:["Date de décès et avis de l’ARC","Preuve de votre autorité si vous réglez la succession"],
   branch:branch("Le décès a-t-il été signalé à l’ARC?","Vérifiez les changements sur votre avis de prestations. Le représentant légal de la succession s’occupe de la déclaration finale.","Le guide de l’ARC précise les renseignements nécessaires. Conservez votre confirmation et vérifiez votre état civil.","Changement déjà signalé","Pas encore")});
  if(has('events','prior'))guide(5.5,'missed-claim','/fr/oubli/',{
   title:"Retrouver la déclaration où un montant a été oublié",why:"Vous avez signalé un montant oublié pour une année antérieure. La démarche dépend de l’année et de l’administration fiscale.",
   step:"Retrouvez la déclaration originale, l’avis de cotisation de l’année et le reçu ou le feuillet. Comparez votre déclaration au montant accepté par l’agence.",
   source:'https://www.canada.ca/en/services/taxes/income-tax/personal-income-tax/after-you-file/change-return.html',sourceLabel:"Instructions de l’ARC pour modifier une déclaration",
   keep:["Déclaration originale et avis de cotisation de l’année visée","Reçus ou feuillets justifiant la modification"],
   branch:branch("Qu’avez-vous trouvé?","Une fois votre avis de cotisation reçu, vérifiez les options « Modifier ma déclaration » ou « ReTRANSMETTRE » de l’ARC. Si la modification touche aussi votre déclaration du Québec, suivez la démarche distincte de Revenu Québec.",
    "Lisez le motif sur l’avis et envoyez les documents demandés. En cas de désaccord, vérifiez le délai d’opposition même si les discussions avec l’agence se poursuivent.","J’ai oublié de demander un montant","La demande a été refusée")});

  // Provincial child payments can appear with the federal deposit. A separate
  // line on the benefit notice does not imply another application or deposit.
  const localPrograms={
   'ontario-child-benefit':"Trouver la prestation ontarienne pour enfants sur votre avis de l’ARC",
   'b-c-family-benefit':"Trouver la prestation familiale de la Colombie-Britannique sur votre avis de l’ARC",
   'ontario-sales-tax-credit':"Vérifier la part relative à la taxe de vente sur votre avis de prestation Trillium de l’Ontario",
   'northern-ontario-energy-credit':"Vérifier votre adresse dans le Nord de l’Ontario sur le formulaire ON-BEN",
   'saskatchewan-low-income-tax-credit':"Vérifier le versement de la Saskatchewan sur votre avis de l’ARC",
   'newfoundland-and-labrador-income-supplement':"Vérifier le supplément de revenu provincial sur votre avis de l’ARC",
   'ontario-seniors-care-at-home-tax-credit':"Rassembler les reçus de frais médicaux payés de votre poche",
   'ontario-senior-homeowners-property-tax-grant':"Trouver le compte d’impôts fonciers de l’Ontario et le formulaire ON-BEN"
  };
  for(const [slug,title] of Object.entries(localPrograms)){
   const m=M.get(slug);if(!m)continue;
   const details={title,stage:"Au moment de produire votre déclaration",step:practicalStep(m.r),why:m.why,more:[...arr(m.r.steps).slice(1),first(m.r.watch_out)].filter(Boolean).join(' ')};
   if(['ontario-child-benefit','b-c-family-benefit'].includes(slug))details.branch=branch("Votre enfant est-il inscrit à l’allocation canadienne pour enfants?",
    "Vérifiez la part provinciale sur votre avis de prestations pour enfants de l’ARC. Les deux partenaires devraient produire les déclarations servant au calcul. Le fédéral et la province peuvent verser les deux montants ensemble.",
    "Si vous êtes admissible, demandez l’allocation canadienne pour enfants. L’ARC vérifiera aussi la prestation provinciale, sans demande distincte.","Inscription déjà faite","Pas encore ou je ne sais pas");
   add(26,slug,details);
  }
  // Rank explicit events and goals ahead of optional, general checks. All eligible
  // candidates from the questionnaire get a step; display limits belong to the UI.
  const goals=[
   ['education','registered-education-savings-plan-resp',12.5,"Vérifier le régime d’épargne-études"],
   ['education','canada-learning-bond',13,"Vous renseigner sur le Bon d’études canadien"],
   ['education','canada-education-savings-grant',13.5,"Demander si vos cotisations donnent droit à une subvention"],
   ['education','quebec-education-savings-incentive-qesi',14,"Demander au fournisseur du REEE comment obtenir le montant du Québec"],
   ['home','rrsp-home-buyers-plan',27,"Vérifier si vous devriez utiliser votre REER pour une première propriété"],
   ['general','tax-free-savings-account-tfsa',19,"Vérifier vos droits de cotisation au CELI"],
  ];
  for(const [goal,slug,rank,title] of goals){const m=M.get(slug);if(!m||!has('saving',goal))continue;
   add(rank,slug,{title,stage:"Avant de cotiser",why:m.why,step:practicalStep(m.r)});}
  const lower=['under20','20to35','35to50','under30','30to60'].includes(p.income),older=['65to69','70to71','72plus'].includes(p.age)||has('events','65');
  const topicOrder=(m)=>{
   const r=m.r, tag=arr(r.life_situations),slug=r.slug,local=r.jurisdiction!=='Federal';
   if(slug==='basic-personal-amount')return 100;
   if(p.home==='own'&&tag.includes('homeowner'))return 23;
   if(older&&slug==='age-amount-for-people-65-and-older')return 20;
   if(tag.includes('low_income')&&lower&&local)return 25;
   if(p.care==='yes'&&tag.includes('caregiver'))return local?26:27;
   if(p.disability==='yes'&&tag.includes('disability'))return local?26:28;
   if((has('events','baby')||has('household','kids'))&&tag.includes('family')&&local)return 28;
   if(m.g==='likely')return 29;
   if(local)return 35;
   return m.g==='auto'?70:45;
  };
  for(const m of M.values()){
   const r=m.r,slug=r.slug;
   if(plans.some(x=>x.slug===slug))continue;
   if(slug==='basic-personal-amount'){
    const onlyGeneral=M.size===1&&!plans.length;
    const hasAnswer=present(p);
    add(100,slug,onlyGeneral?{
     title:hasAnswer?"Vérifier le montant personnel de base":"Commencer par le guide général sur la déclaration",
     generalOnly:true,stage:"Renseignements généraux pour votre déclaration",
     why:hasAnswer?"Vos réponses ne permettent pas de proposer une mesure plus précise. Un premier montant à vérifier est le montant personnel de base.":"Il manque des renseignements pour proposer une mesure personnelle. Voici des renseignements généraux utiles à toute personne qui produit une déclaration.",
     step:"Modifiez vos réponses pour choisir une situation, ou consultez le guide de l’ARC pour vérifier si vous devriez produire une déclaration.",
     value:"Ces réponses ne permettent pas d’estimer votre économie personnelle.",keep:["Vos feuillets fiscaux, s’il y a lieu","Votre dernier avis de cotisation, si vous en avez un"],
     source:OFF.file,sourceLabel:"Exigences de l’ARC concernant la déclaration de revenus",
     branch:branch("Quel point de départ vous convient?","Consultez le guide de l’ARC pour l’année visée. Même sans revenu, produire une déclaration peut donner droit à des versements.",
        "Modifiez vos réponses pour ajouter une situation, par exemple un loyer payé, des frais d’études ou une naissance. Vous pouvez sauter les questions de votre choix.","Vérifier si vous devriez produire une déclaration","Préciser mes résultats")
    }:{title:"Vérifier le montant personnel de base dans votre déclaration",step:practicalStep(r),why:m.why});
    continue;
   }
   const otherTitles={'rdsp-disability-savings-grant-and-bond':"Demander au fournisseur du régime d’épargne-invalidité quelles subventions et quels bons sont offerts",'pension-income-splitting':"Comparer les deux déclarations avant de fractionner un revenu de pension",'age-amount-for-people-65-and-older':"Vérifier le montant en raison de l’âge dans votre déclaration",'child-care-expenses':"Associer chaque reçu de frais de garde au parent qui peut le demander",'government-student-loan-interest':"Trouver le relevé d’intérêts de votre prêt étudiant",'union-dues-and-mandatory-professional-fees':"Comparer vos cotisations syndicales ou professionnelles avec votre feuillet d’emploi",'canada-groceries-and-essentials-benefit':"Vérifier l’Allocation canadienne pour l’épicerie et les besoins essentiels sur votre avis de l’ARC",'spousal-rrsp-contributions':"Vérifier à qui appartiennent les droits REER utilisés"};
   const stageByAction={automatic_when_filing:"Au moment de produire votre déclaration",enter_on_return:"Au moment de produire votre déclaration",apply_separately:"Vérifier la demande",open_account:"Avant de cotiser",business_expense:"Classer vos documents d’entreprise"};
   add(topicOrder(m),slug,{title:otherTitles[slug]||r.title,stage:stageByAction[r.action_level]||r.action_display||"Au moment de produire votre déclaration",
    why:m.why,step:practicalStep(r),more:[...arr(r.steps).slice(1),first(r.watch_out)].filter(Boolean).join(' ')});
  }
  // Keep all matches for the overview, printout and review. The UI opens three at
  // a time. Use the matcher's income- and household-aware priority for the deck.
  const noOtherGoals=!arr(p.events).some(v=>!['none','unsure'].includes(v))&&!arr(p.saving).some(v=>!['none','unsure'].includes(v))&&p.disability!=='yes'&&p.care!=='yes';
  const priority=x=>{
   if(x.slug==='canada-child-benefit'&&(has('household','kids')||has('events','baby')))return -1;
   if(x.slug==='basic-personal-amount')return 100;
   if(noOtherGoals&&qc&&rent&&!['75to100','100to150','over150'].includes(p.income)&&x.slug==='quebec-solidarity-tax-credit')return 0.75;
   if(noOtherGoals&&has('work','business')&&!job&&!p.home&&['','unsure'].includes(p.income||'')&&x.slug==='business-accounting-and-legal-fees')return 0.75;
   return Number.isFinite(M.get(x.slug)?.rank)?M.get(x.slug).rank:x.rank;
  };
  return plans.sort((a,b)=>priority(a)-priority(b)||a.rank-b.rank).map(({rank,...x})=>{
   if(!x.slug)return {...x,effortGroup:x.id==='guide:missed-claim'?'review':'separate',effort:x.id==='guide:lost-my-job'?"Présenter une demande à Service Canada":x.id==='guide:missed-claim'?"Vérifier ou modifier une déclaration antérieure":"Mettre à jour vos renseignements auprès de l’ARC"};
   const m=M.get(x.slug),r=m.r,displayValue=regionalDisplay(answerValue(m,p,x),p.region);
   return {...x,more:r.slug==='canada-employment-amount'&&p.region==='Quebec'&&Number.isFinite(m.rank)?[x.more,x.value].filter(Boolean).join(' '):x.more,effortGroup:x.generalOnly?'review':(effortGroup[r.action_level]||'review'),displayValue,effort:x.generalOnly?"Aucune demande à cette étape":(effortLabels[r.action_level]||r.action_display||"Vérifier mes documents fiscaux"),kind:'entry',group:m.g,href:'/fr/fiches/'+encodeURIComponent(x.slug)+'/',value:Number.isFinite(m.rank)?displayValue:(x.value||m.value||''),
    branch:fullBranch(r,p,x)};
  });
 }
 const api=Object.freeze({buildPlan});root.FinderPlan=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
