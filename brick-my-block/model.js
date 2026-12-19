import {catalog,validateArchitecture} from './engine.js';
export const palette={
 lightgray:{name:'Light bluish gray',hex:'#b4b7b7',ld:71,parts:{}},
 darktan:{name:'Dark tan',hex:'#ad9170',ld:28,parts:{}},
 sandgreen:{name:'Sand green',hex:'#789585',ld:378,parts:{}},
 blue:{name:'Dark blue',hex:'#2d4c68',ld:272,parts:{}},
 white:{name:'White',hex:'#ece8df',ld:15,parts:{}},

 clear:{name:"Transparent",hex:"#b9dce1",ld:47,parts:{}},
 green:{name:'Green',hex:'#407742',ld:2,parts:{'1x2':4107736}},
 red:{name:'Dark red',hex:'#86372c',ld:320,parts:{'1x1':4541376,'1x2':4539102,'1x4':6052777,'2x2':4539104}},
 tan:{name:'Tan (limestone)',hex:'#d7c4a0',ld:19,parts:{'1x1':4113915,'1x2':4109995}},
 brown:{name:'Reddish brown',hex:'#633c28',ld:70,parts:{'1x1':4211242,'1x2':4211149}},
 gray:{name:'Dark bluish gray',hex:'#686c70',ld:72,parts:{'1x1':4211098,'1x2':4211088,'2x4':4211085}},
 black:{name:'Black',hex:'#292c2e',ld:0,parts:{'1x1':300526,'1x2':300426,'1x4':301026,'2x2':300326,'2x4':300126}}
};
const partInfo={'1x1':{price:.07,file:'3005.dat'},'1x2':{price:.10,file:'3004.dat'},'1x4':{price:.15,file:'3010.dat'},'2x2':{price:.14,file:'3003.dat'},'2x4':{price:.21,file:'3001.dat'}};
export function inventory(bricks){let totals=new Map();for(const b of bricks){let p=palette[b.color],meta=catalog[b.color+':'+b.part]||{id:p.parts[b.part],price:partInfo[b.part].price,file:partInfo[b.part].file,ld:p.ld},id=meta.id,kind=b.part==='window3'?'Window frame 1×3×3':b.part==='glass3'?'Window glazing 1×3×3':b.part==='window'?'Window frame 1×2×3':b.part==='window2'?'Window frame 1×2×2':b.part==='glass2'?'Window glazing 1×2×2':b.part==='round2x2'?'Round brick 2×2':b.part==='leaf'?'Plant leaves 4×3':b.part.startsWith('tile')?'Tile '+b.part.slice(4).replace('x','×'):b.part==='doorframe'?'Door frame 1×4×6':b.part==='door'?'Paned door 1×4×6':b.part==='glass'?'Window glazing':b.part==='masonry'?'Masonry 1×2':b.part.startsWith('p')?'Plate '+b.part.slice(1).replace('x','×'):b.part.replace('x','×'),r=totals.get(id)||{id,color:b.color,name:p.name,hex:p.hex,part:kind,shape:b.part,price:meta.price,quantity:0};r.quantity++;totals.set(id,r)}return [...totals.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.part.localeCompare(b.part))}
export function exportCSV(bricks){return 'elementId,quantity\n'+inventory(bricks).map(p=>p.id+','+p.quantity).join('\n')+'\n'}
export function exportJSON(bricks){return JSON.stringify(inventory(bricks).map(p=>({elementId:String(p.id),quantity:p.quantity})),null,2)}
export function exportBrickLink(bricks){
 const colorMap={lightgray:86,black:11,red:59,tan:2,brown:88,gray:85,green:6,clear:12,darktan:69,sandgreen:48,blue:63,white:1};
 const totals=new Map();
 for(let b of bricks){let file=(catalog[b.color+':'+b.part]?.file||partInfo[b.part]?.file);if(!file||colorMap[b.color]===undefined)throw Error('Unknown BrickLink mapping');let part=file.replace(/\.dat$/,'').replace(/^(3069|3070)b$/,'$1'),color=colorMap[b.color],k=part+':'+color;let r=totals.get(k)||{part,color,quantity:0};r.quantity++;totals.set(k,r)}
 return '<INVENTORY>\n'+[...totals.values()].map(p=>'  <ITEM><ITEMTYPE>P</ITEMTYPE><ITEMID>'+p.part+'</ITEMID><COLOR>'+p.color+'</COLOR><MINQTY>'+p.quantity+'</MINQTY></ITEM>').join('\n')+'\n</INVENTORY>\n';
}
export function validateCatalogGeometry(bricks){
 const special={window3:[1,3,9],glass3:[1,3,9],'2x2x3':[2,2,9],'1x2x3':[1,2,9],window:[1,2,9],window2:[1,2,6],glass:[1,2,9],glass2:[1,2,6],door:[1,4,18],doorframe:[1,4,18],masonry:[1,2,3],round2x2:[2,2,3],leaf:[3,4,1]};
 return bricks.flatMap((b,i)=>{let shape=special[b.part];if(!shape){let m=b.part.match(/^(p|tile)?(\d+)x(\d+)$/);shape=m?[+m[2],+m[3],m[1]?1:3]:null};return !shape||Math.min(b.dx,b.dy)!==shape[0]||Math.max(b.dx,b.dy)!==shape[1]||b.h!==shape[2]?[{index:i,part:b.part,actual:[b.dx,b.dy,b.h],expected:shape}]:[]})
}
export function exportLDraw(model){let out=['0 Brick My Block - architectural model','0 Studs 20 LDU; plates 8 LDU'];for(let step of model.steps){out.push('0 // '+step.name);for(let i of step.indices){let b=model.bricks[i],p=palette[b.color],meta=catalog[b.color+':'+b.part]||{file:partInfo[b.part].file,ld:p.ld};const matrix=b.dx>=b.dy?'1 0 0 0 1 0 0 0 1':'0 0 -1 0 1 0 1 0 0';out.push('1 '+meta.ld+' '+((b.x+b.dx/2)*20)+' '+(-8*(b.z+b.h))+' '+((b.y+b.dy/2)*20)+' '+matrix+' '+meta.file)}out.push('0 STEP')}return out.join('\r\n')}
export function validate(model){return validateArchitecture(model)}
