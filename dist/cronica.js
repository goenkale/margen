"use strict";
const ASSETS=[
 ['Grandes empresas','Bolsa · EE. UU.','#f1b85a','Acciones de grandes compañías estadounidenses. La referencia incluye dividendos reinvertidos. El S&P 500 se lanzó en 1957. Para años anteriores se usa la serie histórica reconstruida de NYU.','Grandes'],
 ['Pequeñas empresas','Bolsa · EE. UU.','#ed8969','Cartera de compañías del decil inferior por tamaño en la serie de NYU. Puede moverse mucho más que las grandes, tanto al alza como a la baja.','Pequeñas'],
 ['Bonos del Tesoro','Deuda · 10 años','#65d1bb','Deuda pública de EE. UU. a diez años. Cuenta tanto el cupón como el cambio de precio durante el año. Si suben los tipos, el precio de los títulos ya emitidos suele caer.','Bonos'],
 ['Letras del Tesoro','Deuda · 3 meses','#90b7ec','Referencia de corto plazo. Usamos el tipo medio anual de las letras a tres meses como aproximación. Si la inflación lo supera, pierdes capacidad de compra.','Letras']
];
const HIST={
1928:['Wall Street se dispara','Las grandes compañías avanzan más del 40 % y las pequeñas más del 60 %. El nivel de precios, en cambio, termina por debajo del de diciembre pasado.'],
1929:['Octubre sacude Wall Street','El crac bursátil llega tras el auge de los años veinte. Una caída desde el máximo de septiembre y el rendimiento de enero a diciembre miden cosas distintas.'],
1930:['El pánico llega a los bancos','Los bancos afrontan retiradas de depósitos. El año entero transcurre en recesión y los precios descienden.'],
1931:['La crisis bancaria se extiende','La presión sobre los bancos se agrava. Las dos carteras de acciones pierden más del 40 % y también cae el bono a diez años.'],
1932:['La deflación cambia las cuentas','Los precios vuelven a caer. Aunque las grandes empresas pierden dinero, las pequeñas rebotan en pleno año de recesión.'],
1933:['Roosevelt cierra los bancos','En marzo se suspenden temporalmente las operaciones bancarias en todo el país. El giro de la economía coincide con un extraordinario rebote bursátil.'],
1937:['La recuperación se interrumpe','La economía vuelve a entrar en recesión. El retroceso de las pequeñas empresas supera la mitad de su valor inicial.'],
1942:['El Tesoro fija el rumbo','En abril la Reserva Federal se compromete a sostener un tipo del 0,375 % en las letras para facilitar la financiación de la guerra.'],
1946:['La posguerra encarece la cesta','Los precios suben más del 18 % entre diciembre y diciembre. El interés de las letras apenas compensa una fracción de ese aumento.'],
1951:['La Reserva Federal gana autonomía','Un acuerdo con el Tesoro cambia la política de apoyo a los precios de la deuda pública que había marcado los años de guerra.'],
1957:['Nace el S&P 500','El nuevo índice de quinientos valores sustituye al anterior de noventa. Las grandes compañías cierran a la baja.'],
1969:['Se estrecha el refugio','Las acciones y los bonos a diez años retroceden a la vez. Solo la deuda a corto plazo termina por delante de la inflación.'],
1973:['El petróleo sacude la economía','El embargo petrolero de octubre marca el inicio de una crisis energética. El IPC avanza más deprisa que las letras del Tesoro.'],
1974:['Recesión con precios al alza','En plena crisis del petróleo, la economía pasa los doce meses en recesión. Ninguna de las cuatro carteras supera la subida de precios.'],
1979:['Otro choque petrolero','El encarecimiento del petróleo se suma a la presión sobre los precios. Hasta las letras, con un rendimiento de dos cifras, quedan por debajo del IPC.'],
1981:['El dinero a corto paga más','En el combate contra la inflación, el tipo medio de las letras supera el 14 %. La economía entra de nuevo en recesión.'],
1982:['El año de los bonos','La recesión se prolonga hasta noviembre. El bono del Tesoro a diez años gana más del 30 % al sumar cupón y cambio de precio.'],
1987:['El lunes negro','El 19 de octubre el Dow Jones pierde un 22,6 % en una sola sesión. Pese al susto, las grandes empresas de nuestra serie cierran el año en positivo.'],
1998:['Un gigante al borde de la quiebra','En septiembre, catorce entidades recapitalizan el fondo LTCM. Al cierre se abre una brecha de más de cuarenta puntos entre grandes y pequeñas empresas.'],
2000:['Se rompe la racha','Tras cinco años seguidos con ganancias de más del 20 % en las grandes compañías, la bolsa cae. El bono a diez años avanza a doble dígito.'],
2001:['Las dos caras de la bolsa','La recesión ocupa ocho meses. Las grandes empresas vuelven a caer mientras las pequeñas cierran con fuertes ganancias.'],
2002:['Tres ejercicios en rojo','La cartera de grandes empresas termina por tercer año consecutivo en negativo. Los bonos a diez años ganan terreno en los tres.'],
2006:['La vivienda pierde impulso','La expansión inmobiliaria estadounidense toca techo y la construcción residencial empieza a ceder. Ambas carteras de acciones aún cierran con ganancias.'],
2007:['Tensión en las hipotecas','Las pérdidas en productos ligados a hipotecas se extienden al sistema financiero. Diciembre marca el máximo del ciclo económico estadounidense.'],
2008:['La crisis golpea a la banca','Los problemas hipotecarios desembocan en una crisis financiera. La bolsa cae con fuerza y la deuda pública a diez años gana más de un 20 %.'],
2009:['La bolsa cambia de dirección','La recesión termina en junio. Las acciones rebotan con fuerza, mientras los bonos largos ceden parte de lo ganado el año anterior.'],
2013:['Los bonos se quedan atrás','Las grandes empresas ganan más de un 30 %. La deuda a diez años cierra con pérdidas pese a los intereses cobrados.'],
2020:['La pandemia frena la actividad','En marzo la Reserva Federal baja su tipo objetivo al intervalo del 0 al 0,25 %. La recesión dura dos meses y las acciones terminan el año en positivo.'],
2021:['Los precios aceleran','La inflación entre diciembres supera el 7 %. Las letras apenas pagan intereses y los bonos largos pierden valor.'],
2022:['Caen la bolsa y los bonos','La Reserva Federal eleva los tipos hasta el intervalo del 4,25 al 4,50 % en diciembre. Las pérdidas son muy similares en las grandes empresas y en los bonos largos.'],
2023:['Vuelven los intereses','El tipo objetivo alcanza el 5,25–5,50 % en julio. Las letras rinden más que la inflación y las grandes empresas recuperan terreno.'],
2024:['La Reserva Federal recorta tipos','La Fed reduce el tipo objetivo en septiembre, noviembre y diciembre. Pese a esos recortes, el bono a diez años cierra el año en negativo.'],
2025:['Cuatro cierres positivos','Las cuatro clases de activos superan el alza de precios entre diciembres. La ganancia en grandes empresas vuelve a superar el 15 %.']
};
const moneyFormat=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
function dollars(n){return moneyFormat.format(Math.round(n))+' $'}
function signed(n){return (n>=.5?'+':'')+dollars(n)}
function pct(n,d=2){return (n>0?'+':'')+n.toFixed(d).replace('.',',').replace('-','−')+' %'}
function col(n){return n>0?'up':n<0?'down':''}
function story(m,blind=false){
 if(!blind&&HIST[m.year])return HIST[m.year];
 const [a,b,c,d]=m.rates,k=m.rates.indexOf(Math.max(...m.rates));
 const lead=['Las grandes toman la delantera','Las pequeñas lideran la subida','Los bonos baten a la bolsa','Las letras se imponen'][k];
 const head=m.rates.every(x=>x<m.ipc)?'Los precios ganan la carrera':a<0&&c<0?'La bolsa y los bonos retroceden':a>0&&b<0?'La bolsa avanza a dos ritmos':lead;
 const first=`La mayor rentabilidad corresponde a la cartera de ${ASSETS[k][0].toLowerCase()} (${pct(m.rates[k])}).`;
 const rest=m.ipc<0?` La caída de precios aumenta lo que puedes comprar con cada dólar.`:a<0&&c>0?` Los bonos amortiguan la caída de las grandes empresas en las carteras mixtas.`:Math.abs(a-b)>18?` Las dos carteras de acciones se separan en ${Math.abs(a-b).toFixed(1).replace('.',',')} puntos.`:` Las letras ${d>m.ipc?'superan':'no superan'} la variación del coste de la vida.`;
 return [head,first+rest]
}
function lesson(r){
 const m=market(r.year),parts=r.w.map((w,i)=>w*m.rates[i]/100),best=parts.reduce((k,v,i)=>Math.abs(v)>Math.abs(parts[k])?i:k,0);
 if(r.ret>=0&&r.realRet<0)return `Ganaste en dólares y perdiste poder de compra. Tras dividir el crecimiento de la cartera entre el de los precios, el rendimiento real es ${pct(r.realRet)}.`;
 if(r.ret<0&&r.realRet>0)return 'La caída de los precios ha sido mayor que tu pérdida nominal. Con lo invertido ahora puedes comprar algo más que en enero.';
 if(r.realRet>0&&r.real<r.start/(r.ix/(1+m.ipc/100)))return 'La cartera superó al IPC, pero el proyecto consumió más de lo que ganaste en términos reales. El saldo real ha bajado.';
 if(r.ret < -12)return `Tras perder un ${pct(-r.ret).slice(1)}, el capital invertido necesita una subida del ${pct(100/(1+r.ret/100)-100).slice(1)} para recuperarse, antes de gastos e inflación.`;
 if(m.rates[2]<0&&r.w[2]>=20)return `Los bonos restaron ${Math.abs(parts[2]).toFixed(2).replace('.',',')} puntos a tu rentabilidad. Su precio varía a lo largo del año, aunque el emisor pague los cupones.`;
 return `El mayor efecto lo tuvo la cartera de ${ASSETS[best][0].toLowerCase()}. Con el ${r.w[best]} % del dinero, ${parts[best]>=0?'sumó':'restó'} ${Math.abs(parts[best]).toFixed(2).replace('.',',')} puntos a tu rendimiento.`
}
