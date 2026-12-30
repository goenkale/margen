"use strict";
const ZONES=[
 {name:'Biblioteca de Manhattan',story:'La sala de lectura se llena antes del mediodía. La asociación quiere abrir sus puertas a más vecinos.',jobs:[
 ['Turno de noche','Quienes salen tarde de la fábrica llegan con la sala cerrada. Necesitamos personal hasta las diez.'],
 ['Libros sobre ruedas','Los niños de las calles del río no pueden venir a diario. Una furgoneta llevará las novedades a su puerta.'],
 ['El techo del archivo','La lluvia ya ha alcanzado los diarios más antiguos. Hay que reparar las goteras y restaurar los ejemplares.'],
 ['Un rincón para niños','Los pequeños leen sentados en el suelo. Queremos mesas bajas, cojines y cuentos ilustrados.'],
 ['Lectura en braille','Los lectores ciegos apenas tienen títulos para elegir. El catálogo necesita una sección en braille.'],
 ['La lengua del barrio','Cada semana llegan familias que aún no hablan inglés. Nos piden diccionarios y clases de conversación.'],
 ['El sótano vacío','Hay cajas de libros a la espera de estanterías. Podemos transformar el sótano en una segunda sala.'],
 ['Estufas de invierno','Los lectores vienen con mantas. Sustituir las estufas permitirá estudiar también en enero.'],
 ['Mapas para todos','Una colección de mapas de la ciudad busca hogar. Hay que construir vitrinas para conservarla.'],
 ['El taller de oficios','Los aprendices necesitan manuales que sus familias no pueden pagar. Queremos prestarlos un curso entero.'],
 ['Rampa de acceso','Los escalones de la entrada dejan fuera a algunos lectores. El patio tiene espacio para una rampa.'],
 ['Una sala silenciosa','El tráfico hace difícil concentrarse. Queremos aislar las ventanas de la sala de estudio.']
 ]},
 {name:'Hospital de Queens',story:'El hospital del distrito atiende a todo el que llega. La fundación quiere mantener esa puerta abierta.',jobs:[
 ['La guardia de noche','La lista de espera crece al caer el sol. Una segunda guardia aliviaría la presión en urgencias.'],
 ['Camino al hospital','Una ambulancia se ha averiado. El taller puede repararla y dejar piezas de recambio.'],
 ['Camas de pediatría','Cada noche faltan camas para los más pequeños. Podemos adaptar una sala junto al patio.'],
 ['Una cocina nueva','Los fogones apenas funcionan. Hace falta equipar la cocina para servir comidas calientes en cada planta.'],
 ['Un jardín para sanar','Los pacientes de larga estancia piden un patio con sombra y bancos para recibir visitas.'],
 ['La sala de partos','Las madres comparten un cuarto pequeño. Es posible ampliar la planta de maternidad.'],
 ['Visitas a domicilio','Algunos vecinos mayores viven solos. Un equipo de enfermería podría visitarlos cada semana.'],
 ['La caldera','La vieja caldera se apaga de madrugada. El presupuesto incluye reparar las tuberías de dos alas.'],
 ['Fondo de farmacia','Demasiadas familias se marchan sin medicinas. La farmacia propone cubrir las recetas de quienes lo necesiten.'],
 ['La lavandería','Se acumulan sábanas sin lavar. Un equipo adicional mantendría todas las salas abastecidas.'],
 ['Aprendices de enfermería','Varios jóvenes se han ofrecido para aprender el oficio. Las becas cubrirían uniformes y formación.'],
 ['Una noche cerca','Los familiares de fuera duermen en los pasillos. Hay sitio para camas junto a recepción.']
 ]},
 {name:'Escuela de Brooklyn',story:'La escuela pública ha recibido a decenas de familias nuevas. El vecindario confía en ti para que nadie se quede atrás.',jobs:[
 ['Desayuno en la escuela','Muchos alumnos llegan sin desayunar. Las familias quieren abrir el comedor antes de clase.'],
 ['La ruta del autobús','Los pequeños de la otra punta del distrito caminan casi una hora. Un segundo trayecto los acercaría.'],
 ['Música en las aulas','El piano ha perdido varias teclas. La maestra también pide instrumentos para iniciar una pequeña orquesta.'],
 ['Recreos de lluvia','El patio se encharca cada otoño. Necesitamos drenajes y una cubierta para seguir jugando.'],
 ['El aula de ciencias','Los frascos están vacíos. La profesora propone comprar lupas, material y un microscopio.'],
 ['Un pupitre propio','Seis niños comparten mesa con otros compañeros. El carpintero del barrio nos ha pasado presupuesto.'],
 ['Zapatos de invierno','Algunas familias no pueden comprar botas. La asociación de padres quiere que nadie falte por la nieve.'],
 ['La imprenta escolar','La clase quiere editar un periódico del barrio. Una pequeña prensa serviría a muchas promociones.'],
 ['Un verano de lectura','Queremos mantener la biblioteca abierta durante las vacaciones y prestar libros a las familias.'],
 ['Teatro de barrio','Los alumnos han escrito una obra. Necesitan reparar el escenario y conseguir luces y vestuario.'],
 ['Aulas nocturnas','Los padres también quieren estudiar. Hay docentes disponibles para dar clases al anochecer.'],
 ['Una huerta en el patio','Los alumnos han reservado un rincón al sol. Faltan herramientas, tierra y semillas.']
 ]},
 {name:'Mercado del East River',story:'Los puestos del muelle alimentan al barrio y sostienen a muchas familias. Tu fondo ayudará a mantener vivo el mercado.',jobs:[
 ['Hielo para el pescado','Parte de la captura se pierde antes de venderse. Los puestos quieren compartir una cámara fría.'],
 ['El muelle de carga','Varias tablas del embarcadero han cedido. Los barcos pequeños necesitan volver a descargar con seguridad.'],
 ['Un toldo común','El sol del mediodía estropea la fruta. Una cubierta daría sombra a toda la fila de puestos.'],
 ['La cena del barrio','Al cierre sobra comida que nadie recoge. Una cocina comunal podría aprovecharla cada tarde.'],
 ['Agua en el mercado','Los vendedores acarrean cubos desde la plaza. Hay que instalar fuentes y reparar los desagües.'],
 ['Almacén cooperativo','Las mercancías pasan la noche al raso. El viejo almacén del puerto se puede acondicionar.'],
 ['Las primeras luces','Cuando llegan los primeros carros todavía es de noche. Nos piden faroles para la zona de descarga.'],
 ['La caja del mercado','Los vendedores necesitan un lugar seguro donde guardar el cambio. Proponen una oficina compartida.'],
 ['Un puesto para empezar','Los recién llegados no pueden pagar un puesto entero. El mercado quiere ofrecer espacios por turnos.'],
 ['Carros de reparto','Los clientes de las calles más altas tienen difícil llevar la compra. Queremos poner en marcha un reparto vecinal.'],
 ['Escuela de oficios','Los veteranos se ofrecen a enseñar su oficio a los jóvenes. Hacen falta herramientas y delantales.'],
 ['La plaza del domingo','Las familias quieren un lugar para reunirse. Podemos instalar bancos y mesas junto al agua.']
 ]}
];
// La primera opción es correcta. El motor baraja las tres de manera reproducible.
const QUESTIONS=[
 ['Un fondo gana un 5 % y los precios suben un 8 %. ¿Qué ocurre con su poder de compra?','Cae cerca de un 2,8 %','Sube un 5 %','Cae exactamente un 3 %','Divide 1,05 entre 1,08 y resta 1. La diferencia de porcentajes es solo una aproximación.'],
 ['Una cartera pierde el 50 %. ¿Cuánto tiene que ganar para volver al inicio?','Un 100 %','Un 50 %','Un 75 %','De 100 a 50 se pierde la mitad. Desde 50 hay que duplicar el capital para regresar a 100.'],
 ['Si suben los tipos de mercado, ¿qué suele pasar con un bono ya emitido a tipo fijo?','Su precio baja','Su cupón aumenta','Su precio permanece fijo','Si las nuevas emisiones ofrecen más interés, la antigua suele negociar a un precio menor para competir.'],
 ['La mitad de tu cartera gana un 20 % y el resto pierde un 10 %. ¿Cuál es la rentabilidad conjunta?','Un 5 %','Un 10 %','Un 15 %','Cada mitad aporta su peso por su rendimiento. Suma 10 puntos y resta 5.'],
 ['Tienes 1.000 $ y ganas un 10 % dos años seguidos. Reinviertes los beneficios. ¿Con cuánto acabas?','1.210 $','1.200 $','1.100 $','El segundo año también gana dinero el interés del primero. Es el efecto del interés compuesto.'],
 ['¿Qué riesgo puedes reducir al repartir dinero entre empresas de sectores distintos?','El de depender de una sola empresa','Toda caída del mercado','El de que suban los precios en el país','Diversificar limita el efecto de una quiebra concreta. Una crisis general puede afectar a muchos sectores a la vez.'],
 ['Una cartera pasa de un 60 % a un 75 % en acciones porque estas han subido. ¿Qué significa reequilibrar al 60 %?','Vender parte de las acciones y reasignar el importe','Comprar más acciones','Esperar siempre a que bajen','Reequilibrar devuelve los pesos al objetivo elegido. Puede implicar vender parte de lo que más ha subido.'],
 ['¿Qué mide aquí la rentabilidad total de las grandes empresas?','La variación del precio y los dividendos reinvertidos','Solo la diferencia de precios','Solo el dividendo de diciembre','Al reinvertir los dividendos también participan en la evolución posterior. Un índice solo de precios omitiría esa parte.'],
 ['Tras ganar un 20 % un año y perder un 20 % al siguiente, ¿cómo queda la inversión?','Pierde un 4 %','Queda igual','Gana un 4 %','100 pasa a 120 y después a 96. La segunda variación se aplica sobre una base mayor.'],
 ['¿Qué distingue a una acción de un bono?','La acción representa propiedad y el bono, deuda','Ambos prometen el mismo interés fijo','Solo el bono da derecho de propiedad','Quien compra un bono presta dinero al emisor. Quien compra una acción adquiere una participación en la empresa.'],
 ['Con 100 $ sin intereses, los precios bajan un 5 %. ¿Qué puedes comprar al final?','Algo más que al principio','Exactamente lo mismo','Un 5 % menos','Con deflación, cada dólar compra más. El saldo nominal sigue en 100 $, pero la misma cesta ahora cuesta 95 $.'],
 ['Tienes que pagar mañana una factura fija. ¿Qué dato importa más para poder pagarla?','El efectivo disponible a tiempo','La rentabilidad media de diez años','La mejor subida del último mes','La liquidez consiste en disponer del dinero justo cuando se necesita sin tener que aceptar una venta desfavorable.'],
 ['Si un fondo gana un 6 % y retiras más de lo que ha ganado, ¿puede caer su saldo?','Sí, aunque la cartera sea rentable','Solo cuando hay inflación','No, porque la rentabilidad es positiva','La evolución del patrimonio también incluye aportaciones y retiradas. Aquí los proyectos salen del fondo al inicio del año.'],
 ['Dos fondos rinden igual en total antes de pagos. Si retiran dinero cada año, ¿importa cuándo caen los mercados?','Sí, las caídas tempranas pueden dejar menos para recuperarse','No, solo importa la rentabilidad media','Solo si cambia la inflación','Es el riesgo de secuencia. Retirar después de una caída reduce el capital que participará en el rebote.'],
 ['¿Qué implica una letra a tres meses que se renueva cuatro veces?','Cada renovación puede ofrecer un tipo diferente','El primer tipo queda fijado durante años','Su rentabilidad real nunca será negativa','Es el riesgo de reinversión. Al vencer un título, el siguiente puede pagar más o menos.'],
 ['¿Por qué puede caer un fondo de deuda pública sin que el Estado deje de pagar?','Los bonos cambian de precio en el mercado','Los cupones se anulan al vender','La deuda pública siempre sigue a las acciones','El precio del bono cambia con los tipos de mercado. Al valorar o vender antes del vencimiento aparecen pérdidas o ganancias.'],
 ['Dos bonos de cupón parecido vencen en uno y en diez años. En general, ¿cuál reacciona más a los tipos?','El de diez años','El de un año','Ambos reaccionan siempre igual','Los pagos más lejanos suelen ser más sensibles a los cambios del tipo que se usa para valorarlos hoy.'],
 ['¿Basta con mirar el cierre anual para saber la peor pérdida sufrida en el año?','No, pudo haber una caída y un rebote','Sí, el cierre siempre recoge el mínimo','Sí, si se incluyen los dividendos','Dos años con el mismo cierre pueden tener trayectorias muy diferentes. En este juego solo medimos cierres anuales.'],
 ['Un proyecto costaba 2.000 $ y el IPC sube un 10 %. ¿Cuál es su coste actualizado si sigue el IPC?','2.200 $','2.100 $','1.800 $','Multiplica el precio inicial por 1,10. En la partida las propuestas se actualizan con la inflación acumulada hasta el año anterior.'],
 ['Dos activos suelen subir y bajar juntos. ¿Qué supone combinarlos?','Pueden proteger poco frente a una caída común','Se anulan sus pérdidas','Se garantiza una rentabilidad positiva','Importa cómo se mueven los activos entre sí. Tener varios títulos expuestos al mismo riesgo puede diversificar poco.']
];
