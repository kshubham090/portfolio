// Heat travels along connected image surfaces. Background, gaps, and part seams
// are barriers, so a pointer reveals a shape rather than a circular decal.
export function surfaceSpread({width,height,mask,regions,luminance,seedX,seedY,reach=20}){
 const output=new Float32Array(width*height),dist=new Float32Array(width*height).fill(Infinity);
 const x=Math.max(0,Math.min(width-1,Math.round(seedX))),y=Math.max(0,Math.min(height-1,Math.round(seedY))),seed=y*width+x,label=regions?.[seed];
 if(mask[seed]<30||regions&&!label)return output;
 const heap=[];
 function push(i,d){let n=heap.length;heap.push([i,d]);while(n){const p=(n-1)>>1;if(heap[p][1]<=d)break;heap[n]=heap[p];n=p;}heap[n]=[i,d];}
 function pop(){const first=heap[0],last=heap.pop();if(heap.length){let n=0;while(n*2+1<heap.length){let c=n*2+1;if(c+1<heap.length&&heap[c+1][1]<heap[c][1])c++;if(heap[c][1]>=last[1])break;heap[n]=heap[c];n=c;}heap[n]=last;}return first;}
 dist[seed]=0;push(seed,0);
 while(heap.length){const [i,d]=pop();if(d!==dist[i]&&Math.abs(d-dist[i])>.0001||d>reach*3)continue;
  output[i]=Math.exp(-d*d/(2*reach*reach));const ix=i%width,iy=(i/width)|0;
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const nx=ix+dx,ny=iy+dy;if(nx<0||nx>=width||ny<0||ny>=height)continue;const j=ny*width+nx;
   if(mask[j]<30||regions&&regions[j]!==label)continue;
   if(dx&&dy&&(mask[i+dx]<30||mask[i+dy*width]<30))continue;
   const edge=luminance?Math.abs(luminance[i]-luminance[j])*2:0,nd=d+(dx&&dy?Math.SQRT2:1)*(1+edge);
   if(nd<dist[j]){dist[j]=nd;push(j,nd);}
  }
 }
 return output;
}
