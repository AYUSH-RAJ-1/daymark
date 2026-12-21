// Each scene uses a fixed seed so its thumbnail matches the banner across visits.
const scenes = (() => {
  const original = document.querySelector('#hero svg')
  original.setAttribute('xmlns','http://www.w3.org/2000/svg')
  const list = [{name:'Blue Ridge',svg:original.outerHTML,base:'#e9f2ff',dark:false}]
  let seed=401
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const shape=(d,c,extra='')=>'<path fill="'+c+'" d="'+d+'" '+extra+'/>'
  const line=(d,c,w=1)=>shape(d,'none','stroke="'+c+'" stroke-linecap="round" stroke-width="'+w+'"')
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
  const layer=(x,y,s,art)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+art+'</g>'
  const birds=(x,y,c)=>layer(x,y,1,line('M0 2q6-2 10 5q3-8 10-7M26 13q4-1 7 4q3-6 8-5M-19 15q4 0 6 4q2-5 6-5',c,1.8))
  const stars=()=>many(94,()=>dot(255+545*rnd(),110*rnd(),.35+1.05*rnd(),'#ffffffba'))
  const pine=(x,y,s,c)=>layer(x,y,s,shape('M0-58L-8-36H-4L-12-21H-7L-16-5H-2V2H2V-5H16L7-21H12L4-36H8Z',c))
  const ridge=(y,amp,c)=>shape('M0 180'+many(42,i=>'L'+20*i+' '+(y+amp*Math.sin(i*.55)+rnd()*12))+'V180Z',c)
  const sea=(y,c,glow,x)=>rect(0,y,800,180-y,c)+many(70,()=>{let a=rnd();return rect(x+(rnd()-.5)*(35+a*115),y+a*(180-y),4+rnd()*24,.4+rnd(),glow)})
  const sail=(x,y,s,c)=>layer(x,y,s,shape('M-23-6H26L18 0H-15ZM0-54V-10H-19ZM3-45L21-10H3Z',c))
  const moon=(x,y,r,c)=>dot(x,y,r+14,c+'17')+dot(x,y,r+6,c+'26')+dot(x,y,r,c)
  function scene(name,base,sky,horizon,dark,art){
    const id='scene'+list.length
    const svg='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 180" preserveAspectRatio="none"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+horizon+'"/></linearGradient><linearGradient id="'+id+'fade"><stop offset=".15" stop-color="'+base+'"/><stop offset=".63" stop-color="'+base+'" stop-opacity="0"/></linearGradient></defs>'+rect(0,0,800,180,'url(#'+id+')')+art+rect(0,0,800,180,'url(#'+id+'fade)')+'</svg>'
    list.push({name,base,dark,svg})
  }
  scene('Upper Lake','#ffe9d9','#ff9d83','#ffdf96',false,
    moon(603,88,39,'#fff4be')+birds(487,44,'#714b66')+ridge(98,12,'#d47774')+ridge(107,8,'#8e5873')+sea(119,'#eb8977','#ffe5afb0',597)+sail(696,145,1,'#432d52')+sail(508,128,.46,'#664464')+shape('M640 180Q750 155 800 139V180Z','#412844'))
  scene('Pine Valley','#e0f5eb','#80c8bc','#fff8cc',false,
    moon(528,63,28,'#fff5c6')+ridge(75,16,'#75af96')+ridge(100,17,'#468c7a')+ridge(128,11,'#216564')+
    many(64,i=>pine(346+i*7.5,147-16*Math.cos(i*.23),.15+rnd()*.55,'#216564'))+
    shape('M382 180Q670 177 800 107V180Z','#113f43')+many(26,i=>pine(565+i*10,183-i*2.5,.3+rnd()*(i/20),'#113f43')))
  scene('Northern Lights','#14233b','#101737','#23768b',true, stars()+
    many(35,i=>line('M285 '+(-120+i*3)+' Q446 '+(135+i*.9)+' 591 '+(17+i*1.65)+' T853 '+(20+i),i<25?'#51eec327':'#8bcdff2b',4))+
    shape('M285 180L484 78 562 134 692 60 800 135V180Z','#244564')+shape('M634 93L692 60 743 96 690 77 684 96 670 84Z','#94d3d6')+ridge(132,14,'#10243f')+many(33,i=>pine(491+i*10,187,.3+rnd()*1.15,'#081931')))
  scene('Dune Sea','#f9e8c8','#efb474','#ffeaa9',false,
    dot(653,70,47,'#fff5d6')+shape('M190 155Q412 34 573 101T800 70V180H190Z','#e69852')+shape('M262 180Q547 26 823 163V180Z','#cb6639')+shape('M315 180Q480 86 565 101Q506 104 453 180Z','#f7b55e')+shape('M463 180Q736 65 800 113V180Z','#a64733')+shape('M604 180Q780 137 800 109V180Z','#752f30')+birds(524,41,'#873d26'))
  scene('Moonrise','#1b2044','#292454','#9d83c3',true,stars()+moon(629,66,34,'#fff4da')+ridge(101,9,'#554780')+sea(114,'#383772','#ded8ff90',616)+shape('M300 180V131L405 107 566 147 440 180ZM690 180Q765 95 800 90V180Z','#171935')+many(11,i=>pine(732+i*7,151-i*5,.36+rnd()*.92,'#171935')))
  const city=(x,y,w,h,c,l)=>rect(x,y,w,h,c)+many(Math.floor(w/8)*Math.floor(h/10),i=>rnd()>.53?rect(x+3+i%Math.floor(w/8)*8,y+4+Math.floor(i/Math.floor(w/8))*10,3,4,l):'')
  scene('City at Dusk','#342543','#4d3270','#ff997b',true,
    stars()+dot(561,89,34,'#ffd49e')+many(22,i=>{let h=35+rnd()*54;return city(260+26*i,180-h,28,h,'#684872','#ffdab945')})+
    line('M694 23V97','#30284d',2)+dot(694,23,2,'#ff8a78')+rect(686,43,16,52,'#30284d')+city(675,55,38,126,'#30284d','#ffde9ba8')+
    many(15,i=>{let h=25+rnd()*47;return city(283+i*37,180-h,38,h,'#211e39','#ffd584bd')}))
  const tower=layer(702,127,1,shape('M-13 0L-7-57H7L13 0Z','#fff8dd')+shape('M-10-34H10L11-21H-11Z','#c94934')+rect(-11,-60,22,5,'#243d53')+rect(-7,-72,14,12,'#fff197')+shape('M-12-72L0-83 12-72Z','#b84031')+rect(-3,-12,6,12,'#26374c'))
  scene('Lighthouse','#e1f3fc','#79c3e8','#fcf9ee',false,birds(566,52,'#21506d')+sea(105,'#399db5','#cdefffaa',528)+sail(478,127,.75,'#f4ffff')+tower+
    shape('M557 180L590 148 633 147 668 116 729 113 800 73V180Z','#2a5365')+shape('M625 148L669 110 729 105 800 65V87L749 117 676 120Z','#63977c'))
  const balloon=(x,y,s,c)=>layer(x,y,s,shape('M0 0C-9-16-38-34-27-57C-16-80 16-80 27-57C38-34 9-16 0 0',c)+shape('M0 0C-23-43-13-72 0-74C13-72 23-43 0 0','#fff0ca')+rect(-5,0,10,8,'#593942'))
  scene('Balloon Fields','#fff1de','#f5b3aa','#fff5cd',false,balloon(534,80,.52,'#c45b48')+balloon(656,95,1.1,'#c6444b')+balloon(753,66,.39,'#805990')+
    shape('M250 180Q400 61 559 115T800 82V180Z','#a79769')+shape('M251 180Q461 89 629 141T800 112V180Z','#768359')+shape('M451 180Q618 149 800 122V180Z','#425e49')+many(64,()=>dot(535+265*rnd(),158+rnd()*22,rnd()*2,'#ffdf8d')))
  scene('Star Trails','#191634','#191038','#6a4791',true,stars()+many(19,i=>{let r=18+i*9;return line('M'+(682-r)+' 0A'+r+' '+r+' 0 0 0 '+(682+r*.75)+' '+(.66*r),'#dfcbff4a',.9)})+
    line('M428 67L554 20','#fce4cc85',1.7)+dot(428,67,2,'#fff9ec')+ridge(120,15,'#382856')+shape('M402 180Q523 142 628 119T800 142V180Z','#120f28')+rect(643,94,51,29,'#120f28')+dot(668,94,25,'#120f28')+line('M668 91L708 65','#120f28',11)+rect(653,101,6,8,'#ffeeb2'))
  scene('Snow Peaks','#dfedfa','#899bc9','#ffdcc8',false,moon(524,71,31,'#fff5ce')+
    shape('M266 180L438 104 477 113 636 26 800 158V180Z','#617dab')+shape('M636 26L774 140 675 106 669 125 601 83 524 104Z','#d4e4fa')+shape('M636 26L583 97 609 74 636 103 651 81 708 85Z','#fffefa')+ridge(139,19,'#364a78')+many(42,i=>pine(385+11*i,183,.22+rnd()*.72,'#25365c'))+many(60,()=>dot(333+rnd()*467,rnd()*180,1.3,'#ffffff99')))
  scene('Cherry Blossom','#ffeef2','#f4bccd','#fff6ee',false,
    dot(530,81,41,'#fff9e4')+ridge(130,15,'#df98af')+ridge(156,14,'#a4688e')+line('M805 178Q719 104 764 0M746 75Q688 24 568 27M712 52Q642 65 609 90','#59344a',9)+
    many(55,i=>{let x=540+rnd()*260,y=i<36?rnd()*40+10:77+rnd()*27;return dot(x,y,6+rnd()*14,['#f5709a','#ffb9cb','#fff0ee','#e86f99'][i%4])})+many(40,()=>dot(410+rnd()*390,50+rnd()*130,1+rnd()*2.5,'#ffebee')))
  scene('Deep Space','#111e33','#0a1326','#354877',true,stars()+moon(640,86,55,'#647edd')+
    shape('M640 31A55 55 0 1 1 640 141Q711 94 640 31','#3c4eaf')+line('M588 89C475 161 819 20 696 72','#f2ce9e',8)+line('M584 86C461 174 836 13 697 69','#ffdeb398',2)+dot(507,55,9,'#eab79c')+dot(754,141,14,'#8c96da')+stars().replaceAll('#ffffffba','#ffffff45'))
  return list
})()
