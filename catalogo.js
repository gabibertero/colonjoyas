// Datos ficticios del portfolio. El código pertenece a la pieza, no a su posición.
// Las portadas identifican cada categoría por el código de una de sus piezas.
const covers = {
  "Anillos": "CJAN001",
  "Alianzas": "CJAL003",
  "Cadenas": "CJCA002",
  "Pulseras": "CJP003",
  "Aros": "CJAR002",
  "Dijes": "CJD002",
  "Collares": "CJCO002",
  "Tobilleras": "CJT001",
  "Conjuntos": "CJCN003"
};
const metals = ['Oro','Plata','Plata y oro'];
// sheet identifica la lámina. x e y son porcentajes del recorte original.
const items = [
  {"code":"CJAN001","legacy":"CJ-001","name":"Anillo solitario","kind":"Anillos","material":"Oro","desc":"Piedra central redonda sobre un aro fino.","sheet":"oro","x":1,"y":1},
  {"code":"CJAR001","legacy":"CJ-002","name":"Aros Roma","kind":"Aros","material":"Plata","desc":"Argollas pequeñas de volumen redondeado.","sheet":"plata","x":50,"y":50},
  {"code":"CJD001","legacy":"CJ-003","name":"Dije Gota","kind":"Dijes","material":"Oro","desc":"Silueta de gota con superficie pulida y pasacadena.","sheet":"oro","x":99,"y":50},
  {"code":"CJP001","legacy":"CJ-004","name":"Pulsera Alba","kind":"Pulseras","material":"Plata","desc":"Pulsera rígida abierta con extremos redondeados.","sheet":"plata","x":1,"y":50},
  {"code":"CJAL001","legacy":"CJ-005","name":"Alianzas Unión","kind":"Alianzas","material":"Oro","desc":"Par de alianzas lisas de perfil redondeado.","sheet":"oro","x":50,"y":1},
  {"code":"CJCA001","legacy":"CJ-006","name":"Cadena Grumet","kind":"Cadenas","material":"Oro","desc":"Eslabones planos entrelazados de acabado brillante.","sheet":"oro","x":99,"y":1},
  {"code":"CJP002","legacy":"CJ-007","name":"Pulsera Alba","kind":"Pulseras","material":"Oro","desc":"Pulsera rígida abierta con extremos redondeados.","sheet":"oro","x":1,"y":50},
  {"code":"CJAR002","legacy":"CJ-008","name":"Aros Roma","kind":"Aros","material":"Oro","desc":"Argollas pequeñas de volumen redondeado.","sheet":"oro","x":50,"y":50},
  {"code":"CJCO001","legacy":"CJ-009","name":"Collar Perla","kind":"Collares","material":"Oro","desc":"Perla central entre dos pequeñas esferas.","sheet":"oro","x":1,"y":99},
  {"code":"CJT001","legacy":"CJ-010","name":"Tobillera Astral","kind":"Tobilleras","material":"Oro","desc":"Cadena regulable con pequeñas estrellas colgantes.","sheet":"oro","x":50,"y":99},
  {"code":"CJCN001","legacy":"CJ-011","name":"Conjunto Jazmín","kind":"Conjuntos","material":"Oro","desc":"Collar y par de aros con flores de cinco pétalos.","sheet":"oro","x":99,"y":99},
  {"code":"CJAN002","legacy":"CJ-012","name":"Anillo Esmeralda","kind":"Anillos","material":"Plata","desc":"Piedra verde ovalada con engarce de cuatro uñas.","sheet":"plata","x":1,"y":1},
  {"code":"CJAL002","legacy":"CJ-013","name":"Alianzas Unión","kind":"Alianzas","material":"Plata","desc":"Par de alianzas lisas de perfil redondeado.","sheet":"plata","x":50,"y":1},
  {"code":"CJCA002","legacy":"CJ-014","name":"Cadena Grumet","kind":"Cadenas","material":"Plata","desc":"Eslabones planos entrelazados de acabado brillante.","sheet":"plata","x":99,"y":1},
  {"code":"CJD002","legacy":"CJ-015","name":"Dije Gota","kind":"Dijes","material":"Plata","desc":"Silueta de gota con superficie pulida y pasacadena.","sheet":"plata","x":99,"y":50},
  {"code":"CJCO002","legacy":"CJ-016","name":"Collar Índigo","kind":"Collares","material":"Plata","desc":"Piedra ovalada azul sobre cadena fina.","sheet":"plata","x":1,"y":99},
  {"code":"CJT002","legacy":"CJ-017","name":"Tobillera Astral","kind":"Tobilleras","material":"Plata","desc":"Cadena regulable con pequeñas estrellas colgantes.","sheet":"plata","x":50,"y":99},
  {"code":"CJCN002","legacy":"CJ-018","name":"Conjunto Jazmín","kind":"Conjuntos","material":"Plata","desc":"Collar y par de aros con flores de cinco pétalos.","sheet":"plata","x":99,"y":99},
  {"code":"CJAN003","legacy":"CJ-019","name":"Anillo Trenza","kind":"Anillos","material":"Plata y oro","desc":"Dos tonos se entrelazan en una banda continua.","sheet":"mixto","x":1,"y":1},
  {"code":"CJAL003","legacy":"CJ-020","name":"Alianzas Unión","kind":"Alianzas","material":"Plata y oro","desc":"Par de alianzas lisas de perfil redondeado.","sheet":"mixto","x":50,"y":1},
  {"code":"CJCA003","legacy":"CJ-021","name":"Cadena Grumet","kind":"Cadenas","material":"Plata y oro","desc":"Eslabones planos entrelazados de acabado brillante.","sheet":"mixto","x":99,"y":1},
  {"code":"CJP003","legacy":"CJ-022","name":"Pulsera Alba","kind":"Pulseras","material":"Plata y oro","desc":"Pulsera rígida abierta con extremos redondeados.","sheet":"mixto","x":1,"y":50},
  {"code":"CJAR003","legacy":"CJ-023","name":"Aros Roma","kind":"Aros","material":"Plata y oro","desc":"Argollas pequeñas de volumen redondeado.","sheet":"mixto","x":50,"y":50},
  {"code":"CJD003","legacy":"CJ-024","name":"Dije Gota","kind":"Dijes","material":"Plata y oro","desc":"Silueta de gota con superficie pulida y pasacadena.","sheet":"mixto","x":99,"y":50},
  {"code":"CJCO003","legacy":"CJ-025","name":"Collar Sol","kind":"Collares","material":"Plata y oro","desc":"Sol de dos tonos con rayos ondulados.","sheet":"mixto","x":1,"y":99},
  {"code":"CJT003","legacy":"CJ-026","name":"Tobillera Astral","kind":"Tobilleras","material":"Plata y oro","desc":"Cadena regulable con pequeñas estrellas colgantes.","sheet":"mixto","x":50,"y":99},
  {"code":"CJCN003","legacy":"CJ-027","name":"Conjunto Jazmín","kind":"Conjuntos","material":"Plata y oro","desc":"Collar y par de aros con flores de cinco pétalos.","sheet":"mixto","x":99,"y":99},
  {"code":"CJD004","legacy":"CJ-028","name":"Medalla Norte","kind":"Dijes","subtype":"Medallas","material":"Oro","desc":"Medalla circular con estrella de ocho puntas.","sheet":"simbolos","x":1,"y":1},
  {"code":"CJD005","legacy":"CJ-029","name":"Medalla Norte","kind":"Dijes","subtype":"Medallas","material":"Plata","desc":"Medalla circular con estrella de ocho puntas.","sheet":"simbolos","x":50,"y":1},
  {"code":"CJD006","legacy":"CJ-030","name":"Medalla Norte","kind":"Dijes","subtype":"Medallas","material":"Plata y oro","desc":"Medalla circular con estrella de ocho puntas.","sheet":"simbolos","x":99,"y":1},
  {"code":"CJD007","legacy":"CJ-031","name":"Cruz Serena","kind":"Dijes","subtype":"Cruces","material":"Oro","desc":"Cruz de líneas simples con bordes suaves.","sheet":"simbolos","x":1,"y":99},
  {"code":"CJD008","legacy":"CJ-032","name":"Cruz Serena","kind":"Dijes","subtype":"Cruces","material":"Plata","desc":"Cruz de líneas simples con bordes suaves.","sheet":"simbolos","x":50,"y":99},
  {"code":"CJD009","legacy":"CJ-033","name":"Cruz Serena","kind":"Dijes","subtype":"Cruces","material":"Plata y oro","desc":"Cruz de líneas simples con bordes suaves.","sheet":"simbolos","x":99,"y":99}
];
