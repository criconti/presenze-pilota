// Configurazione pubblica (la chiave "publishable" e' fatta per stare nel browser).
// NON inserire mai qui la chiave "secret" / "service_role".
const CONFIG = {
  URL: 'https://nxeyvyzertieklnglppr.supabase.co',
  KEY: 'sb_publishable_yyHrs_BL2q451VlyS4v7_Q_ZgE-uI_J'
};

// Aspetto del sito: per un altro ente basta cambiare queste righe.
const BRAND = {
  nome: 'Present3',            // nome del servizio, in alto a sinistra (si legge «Presente»)
  ente: 'Rilevazione presenze · progetto pilota',
  logo: '',                    // es. 'logo.png' (file da caricare nel repository, solo se autorizzato)
  colore: ''                   // facoltativo, es. '#0E5A45'
};

// Funzioni attive. Il sistema principale e' il ciondolo alla cattedra.
// qr: true riattiva il QR da telefono come riserva (schermo QR, reti dell'aula, anomalie, impostazioni QR).
const FUNZIONI = { qr: false, giustificazioni: false };   // giustificazioni: servivano allo studente con il telefono

// Dati del fornitore: compaiono in fondo a ogni pagina.
const AZIENDA = { nome: 'IL TUO CLIC', piva: '01795170099', email: 'informazioni@iltuoclic.it', tel: '348 381 0229' };
