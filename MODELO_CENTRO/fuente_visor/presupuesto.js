// Main color pass. Reserve the complete dynamic batch even when it is culled.
export function allowance(low,eco,objects){
 let triangles=low?250000:600000,calls=149
 if(eco)triangles=Math.min(218000,triangles)
 for(const obj of objects){
  if(!obj.visible)continue
  obj.traverseVisible(m=>{
   if(!m.isMesh||m.userData.imported)return
   const g=m.geometry
   triangles-=(g.index?.count??g.attributes.position.count)/3
   calls--
  })
 }
 return {triangles,calls}
}
