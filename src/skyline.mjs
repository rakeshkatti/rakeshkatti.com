// Small isometric skyline used when the two standalone city SVGs are absent.
export function skyline(night) {
  const c=night
    ? ['#1d2b47','#101c30','#253957','#485680','#ffd791','#7c89ab','#375074','#173956','#27545b','#316768','#f9c989','#989dbe','#71729b','#37436a','#b478e0','#b3d4e9']
    : ['#c0dbd2','#5a8395','#85afa9','#729f9c','#4f6b7b','#fff3d7','#e4c695','#237162','#4c9870','#96c268','#f7bd5e','#fff8e7','#bacdd0','#598193','#9757c5','#a5d9e3']
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 740" width="1080" height="740">'
  const pt=(x,y,z=0)=>[540+x-y,445+(x+y)/2-z]
  const points=ps=>ps.map(p=>pt(...p).join(',')).join(' ')
  function poly(ps,fill){s+='<polygon points="'+points(ps)+'" fill="'+c[fill]+'"/>'}
  function line(ps,col,w=3){s+='<polyline points="'+points(ps)+'" fill="none" stroke="'+c[col]+'" stroke-width="'+w+'"/>'}
  function oval(x,y,z,w,h,col){
    const [a,b]=pt(x,y,z)
    s+='<ellipse cx="'+a+'" cy="'+b+'" rx="'+w+'" ry="'+h+'" fill="'+c[col]+'"/>'
  }
  function box(x,y,z,w,d,h,l,r,t){
    const a=x+w,b=y+d,k=z+h
    poly([[x,b,z],[a,b,z],[a,b,k],[x,b,k]],l)
    poly([[a,y,z],[a,b,z],[a,b,k],[a,y,k]],r)
    poly([[x,y,k],[a,y,k],[a,b,k],[x,b,k]],t)
  }
  function tree(x,y,r) {
    oval(x,y,0,r*1.3,r*.59,2)
    line([[x,y,0],[x,y,r*1.9]],1,5)
    oval(x,y,r*1.85,r,r*1.17,7)
    oval(x-r*.2,y,r*2.12,r*.89,r*.94,8)
    oval(x-r*.5,y,r*2.34,r*.57,r*.57,9)
  }
  function building(x,y,w,d,h,i){
    box(x,y,0,w,d,h,12,13,11)
    for(let z=11;z<h-6;z+=17){
      line([[x+4,y+d,z],[x+w-4,y+d,z]],3,9)
      line([[x+w,y+4,z],[x+w,y+d-4,z]],1,9)
      for(let a=6;a<w-5;a+=10) line([[x+a,y+d,z],[x+a+5,y+d,z]],night && (a+z+i)%4<2?4:15,6)
    }
    box(x+7,y+7,h,w*.55,d*.6,11,12,13,11)
  }
  box(-238,-238,-23,476,476,22,2,1,0)
  for(let i=-210;i<230;i+=32) tree(i,-218,16+Math.abs(i%9))
  ;[[-190,-177,54,52,96],[-109,-208,57,48,164],[-34,-205,64,51,196],[63,-193,54,47,124],[149,-212,58,57,162],[-218,-84,69,66,153]].forEach((b,i)=>building(...b,i))
  for(let i=-214;i<228;i+=29)tree(i,-123,15+Math.abs(i%8))
  building(-202,22,52,58,79,4)
  // Cricket ground and four floodlight towers.
  for(const [x,y] of [[58,-99],[193,-99],[58,15],[193,15]]){
    line([[x,y,0],[x,y,123]],13,5)
    box(x-10,y-4,119,26,8,15,11,12,4)
  }
  for(const [z,w,h,col] of [[1,104,57,13],[15,108,56,12],[29,112,58,13],[38,116,60,11],[39,103,52,3],[40,89,43,14],[41,81,38,8],[42,66,31,9]]) oval(129,-44,z,w,h,col)
  box(110,-49,42,38,10,1,6,6,5)
  for(let i=61;i<=223;i+=26)tree(i,40,15)
  // Vidhana Soudha with stepped plinth, columns and domes.
  function dome(x,y,z,r){
    box(x-r*.66,y-r*.66,z,r*1.32,r*1.32,r*.84,5,6,11)
    for(let j=-1;j<=1;j++)line([[x+j*r*.4,y+r*.66,z+3],[x+j*r*.4,y+r*.66,z+r*.75]],4,4)
    oval(x,y,z+r,r,r*.49,6)
    oval(x,y,z+r*1.46,r*.89,r*.82,10)
    oval(x-r*.17,y,z+r*1.6,r*.67,r*.64,5)
    oval(x,y,z+r*2.2,r*.19,r*.13,10)
    line([[x,y,z+r*2.2],[x,y,z+r*2.85]],10,3)
  }
  box(-159,-80,1,208,132,11,6,13,5)
  box(-152,-74,12,194,117,86,5,6,11)
  for(let z=22;z<=77;z+=26){
    for(let i=-143;i<40;i+=13)line([[i,43,z],[i,43,z+15]],4,7)
    for(let i=-65;i<40;i+=14)line([[42,i,z],[42,i,z+15]],1,7)
    box(-155,-76,z+17,200,122,5,6,6,11)
  }
  box(-161,-80,99,211,133,7,5,6,11)
  for(const x of [-135,24])for(const y of [-56,30])dome(x,y,106,17)
  box(-99,20,12,91,56,93,6,6,11)
  box(-91,64,27,74,13,58,13,13,5)
  for(let i=-94;i<=-10;i+=14)box(i,74,22,7,8,70,11,6,5)
  for(let i=0;i<4;i++)box(-105+i*4,38,89+5*i,106-i*8,50-i*2,5,5,6,11)
  dome(-52,0,106,40)
  line([[-52,0,220],[-52,0,247]],13,2)
  for(let i=0;i<3;i++)line([[-52,0,247-i*4],[-73,0,247-i*4]],[10,11,7][i],4)
  for(let i=0;i<7;i++)box(-96,80+i*5,0,87,6,23-i*3,5,6,11)
  for(let i=-213;i<=224;i+=28)if(i<-90||i>0)tree(i,103,15+Math.abs(i%10))
  // Elevated Purple Line.
  for(let i=-208;i<=214;i+=82)box(i,159,0,15,14,76,12,13,11)
  box(-230,146,72,462,43,15,12,13,11)
  line([[-228,190,80],[231,190,80]],13,4)
  for(let i=-180;i<=106;i+=94){
    box(i,153,89,89,28,37,11,12,11)
    box(i,153,93,90,29,8,14,14,14)
    for(let j=5;j<82;j+=14)box(i+j,181,105,10,1,14,1,1,1)
    box(i+7,159,126,67,12,4,12,13,11)
    box(i+89,156,103,1,22,17,1,1,1)
  }
  for(let i=-212;i<=222;i+=29)tree(i,217,13+Math.abs(i%7))
  return s+'</svg>'
}
