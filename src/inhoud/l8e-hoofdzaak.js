// ===== Ronde 7 V3: meer soorten hoofdzaakvragen op niveau 6 (11-12-2026) =====
// L6.hoofdzaak had vooral "Wat is de hoofdgedachte?". Nu ook: welke titel past, en wat doet een alinea.
// Moet vóór l9-slot laden (daar maakt leesLeerdoelen de leerdoelen uit TEKSTEN).
(function(){
  const HZ={
    'Nepnieuws herkennen':[
      ['Welke titel past ook goed bij deze tekst?','Zo ontmasker je een nepbericht','Waarom sociale media verboden moeten worden§Dat staat niet in de tekst. De tekst geeft tips, geen verbod.','De geschiedenis van de krant§Over vroeger gaat de tekst niet.','Hoe je zelf een nieuwsbericht schrijft§De tekst gaat over berichten controleren, niet over schrijven.'],
      ['Wat doet alinea 2?','Ze geeft tips om nepnieuws te herkennen.','Ze legt uit wat nepnieuws precies is.§Dat doet alinea 1.','Ze waarschuwt voor koppen die je laten klikken.§Dat staat in alinea 3.','Ze noemt de gevolgen van nepnieuws.§Daar gaat de tekst niet over.']],
    'Reclame van influencers':[
      ['Welke titel past ook goed bij deze tekst?','Filmpje of reclame?','Zo word je zelf een bekende influencer§De tekst geeft geen tips om influencer te worden.','De beste spullen om online te kopen§De tekst raadt geen spullen aan.','Waarom TikTok slecht is voor kinderen§Dat staat niet in de tekst.'],
      ['Wat doet alinea 3?','Ze legt uit waarom verborgen reclame lastig is.','Ze noemt de regels voor influencers.§Dat doet alinea 2.','Ze vertelt hoe influencers geld verdienen.§Dat staat in alinea 1.','Ze geeft een oplossing voor het probleem.§Alinea 3 geeft geen oplossing. Ze legt uit waarom het lastig is.']],
    'Schermen en slaap':[
      ['Welke titel past ook goed bij deze tekst?','Waarom je beter geen scherm in bed gebruikt','De beste apps om voor het slapen te gebruiken§De tekst raadt juist aan om geen scherm te gebruiken.','Hoe een tablet in de fabriek wordt gemaakt§Daar gaat de tekst niet over.','Waarom kinderen meer moeten sporten§Sport komt niet voor in de tekst.'],
      ['Wat doet alinea 2?','Ze legt uit hoe een scherm je slaap verstoort.','Ze geeft een advies voor het slapengaan.§Dat doet alinea 3.','Ze vertelt hoeveel kinderen in bed op een scherm kijken.§Alinea 1 zegt dat veel kinderen dat doen, maar noemt geen aantal.','Ze noemt de voordelen van blauw licht.§Blauw licht wordt juist als probleem genoemd.']],
    'Wilde bijen':[
      ['Welke titel past ook goed bij deze tekst?','Bijen zonder imker hebben hulp nodig','Zo maak je zelf honing in je tuin§De tekst gaat niet over honing maken.','Waarom bijen gevaarlijk zijn voor kinderen§De tekst noemt geen gevaren van bijen.','Alles wat je moet weten over de honingbij§De tekst gaat juist over wilde bijen.'],
      ['Wat doet alinea 2?','Ze legt uit waarom wilde bijen belangrijk zijn.','Ze vertelt waar wilde bijen wonen.§Dat staat in alinea 1.','Ze noemt wat jij kunt doen om bijen te helpen.§Dat staat in alinea 3.','Ze legt uit hoe een imker honing oogst.§Daar gaat de tekst niet over.']],
    'De wolf is terug':[
      ['Welke titel past ook goed bij deze tekst?','De wolf: welkom of niet?','Zo jaag je op wilde zwijnen§Daar gaat de tekst niet over.','Waarom de wolf is uitgestorven§De wolf is juist terug in Nederland.','De Veluwe als vakantieplek§De Veluwe wordt alleen genoemd als plek waar de wolf leeft.'],
      ['Wat doet alinea 3?','Ze noemt bezwaren tegen de wolf.','Ze noemt voordelen van de wolf.§Dat doet alinea 2.','Ze vertelt sinds wanneer de wolf terug is.§Dat staat in alinea 1.','Ze legt uit hoe je een wolf herkent.§Daar gaat de tekst niet over.']],
    'Zeehonden in de opvang':[
      ['Wat is de hoofdgedachte?','Zwakke zeehonden kunnen in een opvang weer sterk worden.','Zeehonden zijn gevaarlijke dieren die je moet vermijden.§Dat een zeehond kan bijten, is maar een detail in alinea 3.','Er leven steeds minder zeehonden langs de kust.§Dat staat niet in de tekst.','Het Zeehondencentrum ligt in de provincie Groningen.§Dat klopt, maar het is een detail en niet de hoofdgedachte.'],
      ['Wat doet alinea 3?','Ze vertelt wat je doet als je een zeehond vindt.','Ze legt uit waarom zeehonden ziek worden.§Dat staat niet in de tekst.','Ze vertelt wat er in de opvang gebeurt.§Dat staat in alinea 2.','Ze noemt waar zeehonden worden gevonden.§Dat staat in alinea 1.']],
    'Zo werkt een sluis':[
      ['Welke titel past ook goed bij deze tekst?','Een lift voor schepen','De langste rivier van Nederland§De tekst gaat niet over rivieren zelf, maar over sluizen.','Zo bestuur je een groot schip§De tekst legt niet uit hoe je een schip bestuurt.','Waarom schepen soms zinken§Daar gaat de tekst niet over.']]
  };
  for(const [titel,vragen] of Object.entries(HZ)){
    const t=TEKSTEN.find(x=>x.niv===6&&x.titel===titel); if(!t) throw new Error('Hoofdzaak: tekst niet gevonden: '+titel);
    vragen.forEach(q=>t.vragen.push(['hoofdzaak'].concat(q)));
  }
})();
