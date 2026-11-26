// Datos por defecto de Lastre: plan, ruta de 12 semanas y recetario.
// Los usa la app y los agentes automáticos (api/cron.js).

export const PLAN = {
  1: { clave: "pierna-fuerza", nombre: "Pierna · Fuerza", gym: true, foco: "Básicos pesados. Descansa 2-3 min.", ej: [
    ["Sentadilla trasera en rack","4 × 4-6 · RIR 1-2"],["Peso muerto rumano con barra","3 × 6-8 · RIR 2"],["Prensa Hammer Strength","3 × 8-10"],
    ["Curl femoral tumbado (máquina)","3 × 10-12"],["Gemelo en máquina de pie","4 × 10-12"],["Elevación de piernas en paralelas con mancuerna","3 × 10-12"]]},
  2: { clave: "torso-lastre-fuerza", nombre: "Torso · Lastre pesado", gym: true, foco: "El día fuerte de dominadas y fondos lastrados. Descansa 2-3 min.", ej: [
    ["Dominadas lastradas","5 × 3-5 · RIR 1-2"],["Fondos lastrados","5 × 4-6 · RIR 1-2"],["Remo iso-lateral Hammer Strength","3 × 6-8"],
    ["Press militar con barra en rack","3 × 6-8"],["Curl con barra Z","3 × 8-10"]]},
  3: { clave: "futbol-lastre", nombre: "Lastre ligero + Fútbol", gym: true, foco: "35 min de pesas antes del fútbol, sin pierna y lejos del fallo. Luego, a jugar.", ej: [
    ["Dominadas supinas lastradas","3 × 6-8 · RIR 2-3"],["Flexiones lastradas (disco a la espalda)","3 × 8-12 · RIR 2"],["Remo invertido lastrado en multipower","3 × 8-10"],
    ["Plancha con disco","3 × 30-45 s"],["Fútbol","60-90 min",true]]},
  4: { clave: "pierna-hiper", nombre: "Pierna · Volumen", gym: true, foco: "Menos carga y más repeticiones. El sábado hay partido.", ej: [
    ["Sentadilla búlgara con mancuernas","3 × 8-10"],["Hip thrust con barra en banco","3 × 8-12"],["Extensión de cuádriceps (máquina)","3 × 12-15"],
    ["Curl femoral sentado (máquina)","3 × 10-12"],["Gemelo sentado (máquina)","3 × 12-15"]]},
  5: { clave: "torso-lastre-volumen", nombre: "Torso · Lastre volumen", gym: true, foco: "Más series con menos lastre. Descansa 90 s.", ej: [
    ["Dominadas lastradas","4 × 6-8 · RIR 1"],["Fondos lastrados","4 × 8-10 · RIR 1"],["Press inclinado iso-lateral Hammer Strength","3 × 8-10"],
    ["Remo bajo en polea","3 × 10-12"],["Elevaciones laterales en polea","4 × 12-20"],["Face pull en polea","3 × 15"]]},
  6: { clave: "partido-lastre", nombre: "Partido + Lastre corto", gym: true, foco: "25 min de pesas por la mañana o después del partido. Técnica, sin apretar.", ej: [
    ["Partido","60-90 min",true],["Dominadas lastradas","3 × 5 · RIR 3"],["Fondos lastrados","3 × 6 · RIR 3"],["Rueda abdominal","3 × 10"]]},
  0: { clave: "descanso", nombre: "Descanso", gym: false, foco: "Paseo largo y haz la compra de la semana.", ej: [
    ["Paseo","8-10k pasos"],["Movilidad","15 min"]]}
};

export const RUTA = [
  { t: "Arranque", obj: "Abrir la cuenta y fijar tu punto de partida.", x: [
    ["s1a","Elegir nombre y abrir la cuenta en Instagram y TikTok"],["s1b","Escribir la bio: «Trabajo de 8 a 16. Dominadas con lastre. Reto de 12 semanas.»"],
    ["s1g","Lunes: peso, cintura y fotos en ayunas; rellenar la pestaña Yo"],["s1h","Lunes en el Fitness Park: comprobar rack, multipower, paralelas, cinturón de lastre y máquinas Hammer; apuntar en Yo lo que no haya"],["s1c","Martes: test de dominadas lastradas, el máximo lastre con 5 repeticiones limpias"],["s1d","Publicar el vídeo 1: así es mi semana"],["s1e","Publicar el vídeo 2: mi reto de 12 semanas"]]},
  { t: "Coger ritmo", obj: "Tres publicaciones y que la gente empiece a comentar.", x: [
    ["s2a","Vídeo 3: el error que casi todos cometen al meter lastre"],["s2b","Vídeo 4: mi entreno de 35 minutos cuando voy justo"],
    ["s2c","Carrusel: semana 1 de 12 en números"],["s2d","Cerrar cada publicación con «comenta LASTRE y te aviso»"]]},
  { t: "Constancia", obj: "Mantener el ritmo sin fallar ni una publicación.", x: [
    ["s3a","Publicar los 3 guiones del productor"],["s3b","Responder todos los comentarios en menos de 24 h"],["s3c","Guardar los mejores clips en una carpeta"]]},
  { t: "Revisión del mes 1", obj: "Comparar con la semana 1 y contarlo.", x: [
    ["s4a","Publicar los 3 guiones"],["s4b","Carrusel: 1 mes de lastre, antes y ahora"],["s4c","Leer el informe mensual del analista de negocio"]]},
  { t: "Descarga", obj: "Entreno a mitad de series. Contenido de técnica.", x: [
    ["s5a","Hacer la semana de descarga sin saltártela"],["s5b","Tres vídeos de técnica con lastre"],["s5c","Encuesta en stories: ¿qué te frena para meter lastre?"]]},
  { t: "Colaboraciones", obj: "Salir de tu audiencia y llegar a otra.", x: [
    ["s6a","Escribir a 3 cuentas del nicho para hacer algo juntos"],["s6b","Publicar los 3 guiones"],["s6c","Grabar un reto: máximas dominadas con +10 kg"]]},
  { t: "Escuchar", obj: "Saber qué compraría tu audiencia.", x: [
    ["s7a","Encuesta: ¿te interesaría mi programa de 12 semanas?"],["s7b","Apuntar las 10 preguntas que más te hacen por mensaje"],["s7c","Publicar los 3 guiones"]]},
  { t: "Revisión del mes 2", obj: "Esqueleto del programa que vas a vender.", x: [
    ["s8a","Carrusel: 2 meses de lastre"],["s8b","Escribir el índice de «Mis 12 semanas de lastre»"],["s8c","Leer el informe mensual"]]},
  { t: "Lista de espera", obj: "Anunciar el programa y juntar interesados.", x: [
    ["s9a","Vídeo: «Estoy preparando el plan que he seguido yo»"],["s9b","Recoger interesados con «comenta LASTRE»"],["s9c","Consulta breve con un abogado o el COLEF sobre el formato de venta"]]},
  { t: "Descarga y material", obj: "Montar el programa mientras el cuerpo descansa.", x: [
    ["s10a","Semana de descarga"],["s10b","Grabar los vídeos de técnica del programa"],["s10c","Terminar de escribir el programa"]]},
  { t: "Test final", obj: "Demostrar el resultado.", x: [
    ["s11a","Martes: retest de dominadas lastradas a 5 repeticiones"],["s11b","Vídeo de resultados: semana 1 contra semana 11"],["s11c","Avisar a la lista: la semana que viene sale"]]},
  { t: "Lanzamiento", obj: "Vender el programa a tu lista.", x: [
    ["s12a","Abrir la venta de «Mis 12 semanas de lastre»"],["s12b","Carrusel con los resultados completos"],["s12c","Revisión final de la fase 1 con el equipo"]]}
];

export const RECETAS = [
  { toma: "10:30 · Trabajo", nombre: "Tostadas de aguacate y huevo con queso batido", kcal: 530, prot: 38, rac: "1 ración · 5 min",
    ing: ["60 g de pan","Medio aguacate","2 huevos cocidos (10 min la noche antes)","Una tarrina de 250 g de queso fresco batido 0 %"],
    pasos: ["Chafa el aguacate sobre el pan con sal.","Encima, los huevos en rodajas.","El queso batido, de postre con canela."] },
  { toma: "10:30 · Trabajo", nombre: "Bocadillo de tortilla y atún", kcal: 455, prot: 42, rac: "1 bocadillo · 5 min",
    ing: ["80 g de pan de barra","2 huevos y 100 g de claras de brick","1 lata pequeña de atún al natural","Tomate"],
    pasos: ["Bate los huevos y las claras con el atún.","Haz una tortilla francesa sin aceite en sartén antiadherente.","Al pan con tomate y envuelto en papel de aluminio."] },
  { toma: "16:15 · Comida", nombre: "Pollo a la sartén con patatas y pimiento", kcal: 580, prot: 52, rac: "1 ración · 20 min",
    ing: ["200 g de pechuga de pollo en tiras","300 g de patata en dados","1 pimiento","1 cucharada de aceite, sal y pimentón"],
    pasos: ["Patata tapada al microondas, 8-10 minutos, con sal.","Mientras, pollo y pimiento a la sartén con el aceite, 10 minutos.","Echa la patata a la sartén con el pimentón y dora 2 minutos."] },
  { toma: "16:15 · Comida", nombre: "Lentejas de bote con pollo y verdura", kcal: 520, prot: 52, rac: "1 ración · 15 min",
    ing: ["Medio bote de lentejas cocidas (unos 200 g escurridas)","150 g de pollo en dados","100 g de sofrito congelado","150 g de tomate triturado, pimentón y 1 cucharadita de aceite"],
    pasos: ["Saltea el sofrito y el pollo con el aceite, 6 minutos.","Añade el tomate, el pimentón y las lentejas lavadas.","5 minutos a fuego bajo y listo."] },
  { toma: "16:15 · Comida", nombre: "Arroz salteado con carne picada magra", kcal: 565, prot: 40, rac: "1 ración · 15 min",
    ing: ["70 g de arroz (o un vasito de arroz ya cocido)","150 g de carne picada de ternera 5 % o de cerdo magro","200 g de verdura salteada congelada","1 cucharadita de aceite y un chorro de salsa de soja"],
    pasos: ["Dora la carne con el aceite.","Echa la verdura congelada y el arroz cocido.","Saltea 5 minutos con la soja."] },
  { toma: "Merienda · Antes de entrenar", nombre: "Bocadillo de pollo y aguacate", kcal: 410, prot: 38, rac: "1 bocadillo · 3 min",
    ing: ["80 g de pan","100 g de pollo a la plancha (haz 100 g de más en la comida)","Un cuarto de aguacate","Tomate y sal"],
    pasos: ["Chafa el aguacate en el pan.","Añade el pollo y el tomate en rodajas.","Listo."] },
  { toma: "Merienda · Antes de entrenar", nombre: "Queso batido con avena y plátano", kcal: 410, prot: 34, rac: "1 bol · 2 min",
    ing: ["350 g de queso fresco batido 0 %","40 g de copos de avena","1 plátano","Canela"],
    pasos: ["Todo en un bol.","El plátano cortado encima.","Si te gusta más blando, déjalo 10 minutos en la nevera."] },
  { toma: "Cena · Después de entrenar", nombre: "Lomo de cerdo con boniato y ensalada de aguacate", kcal: 555, prot: 48, rac: "1 ración · 15 min",
    ing: ["200 g de lomo de cerdo en filetes","250 g de boniato","Lechuga, tomate y un cuarto de aguacate","Sal y pimienta"],
    pasos: ["Boniato pinchado con un tenedor: 8-10 minutos al microondas.","Lomo a la plancha, 2 minutos por cada lado.","Ensalada con el aguacate y sal."] },
  { toma: "Cena · Después de entrenar", nombre: "Tortilla de patatas al microondas con ensalada de atún", kcal: 475, prot: 44, rac: "1 ración · 15 min",
    ing: ["2 huevos y 150 g de claras","200 g de patata en láminas finas y media cebolla","1 cucharadita de aceite","Ensalada con 1 lata pequeña de atún al natural"],
    pasos: ["Patata y cebolla tapadas al microondas, 8 minutos, con sal.","Mezcla con los huevos y las claras y cuaja en sartén con el aceite, 3 minutos por lado.","Al plato con la ensalada de atún."] },
  { toma: "Cena · Después de entrenar", nombre: "Hamburguesa casera con patatas gajo", kcal: 485, prot: 47, rac: "1 ración · 25 min",
    ing: ["200 g de carne picada de ternera 5 %","250 g de patata en gajos","1 cucharadita de aceite y pimentón","Lechuga y tomate"],
    pasos: ["Gajos con aceite y pimentón: 25 minutos al horno a 200 °C o en freidora de aire.","Hamburguesa a la plancha con sal, 3-4 minutos por lado.","Con la ensalada."] }
];

export const TOMAS = ["10:30 · Trabajo","16:15 · Comida","Merienda · Antes de entrenar","Cena · Después de entrenar"];
