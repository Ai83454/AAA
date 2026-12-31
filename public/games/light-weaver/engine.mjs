export const N=7, DIR=[[0,-1],[1,0],[0,1],[-1,0]];
export const key=(x,y)=>x+','+y;
const dir=(a,b)=>DIR.findIndex(([dx,dy])=>dx===Math.sign(b[0]-a[0])&&dy===Math.sign(b[1]-a[1]));
const reflect=(d,m)=>m===0?[1,0,3,2][d]:[3,2,1,0][d];
export function buildLevel(l,index){
 const solution={}, mirrors={};
 for(let i=1;i<l.path.length-1;i++){
  const a=l.path[i-1],b=l.path[i],c=l.path[i+1],d=dir(a,b),out=dir(b,c),k=key(...b);
  if(d<0||out<0||d===out||d===(out+2)%4)throw Error('Invalid turn: '+l.name+':'+k);
  solution[k]=reflect(d,0)===out?0:1;mirrors[k]=solution[k]^((i+index)%3===0?0:1);
 }
 l.decoys.forEach(([x,y],i)=>mirrors[key(x,y)]=(i+index)%2);
 const crystals=new Set((l.crystals||[]).map(x=>key(...x))),blocks=new Set((l.blocks||[]).map(x=>key(...x)));
 return {source:l.path[0],goal:l.path.at(-1),solution,mirrors,crystals,blocks,par:Object.keys(solution).filter(k=>solution[k]!==mirrors[k]).length};
}
export function trace(level,m){
 let [x,y]=level.source,d=1,points=[[x,y]],seen=new Set(),hits=new Set(),won=false,loop=false,blocked=false,goalReached=false;
 for(let step=0;step<196;step++){
  const [dx,dy]=DIR[d];x+=dx;y+=dy;points.push([x,y]);
  if(x<0||x>=N||y<0||y>=N)break;
  const k=key(x,y);
  if(level.blocks.has(k)){blocked=true;break}
  if(level.crystals.has(k))hits.add(k);
  if(x===level.goal[0]&&y===level.goal[1]){goalReached=true;won=hits.size===level.crystals.size;break}
  const s=k+','+d;if(seen.has(s)){loop=true;break}seen.add(s);
  if(Object.hasOwn(m,k))d=reflect(d,m[k]);
 }
 return {points,won,loop,blocked,goalReached,hits};
}
export const rating=(moves,par)=>moves<=par?3:moves<=par+3?2:1;
